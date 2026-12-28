# willbook — Project Context

## Vision

A book discovery and journaling app that makes it easy for readers to find books they love, build a personal shelf, and track their reading life.

## Core MVP Scope

1. **Book search** — find books via Google Books API
2. **Personal shelf** — save books to your account
3. **Reading status** — categorize books as "To Read", "Currently Reading", or "Read"
4. **Collections view** — see books grouped by status

Post-MVP:
- **Page-level reading progress tracking** ✅ Built (Session 4)
- **Book detail page** *(in progress — `feature/book-page`)*: dedicated page per shelf book showing cover, description (fetched from Google Books API), reading status, full progress history, and notes attached to progress updates. No new tables required — uses the existing `note` field on `reading_progress`.
- **Standalone notes** *(deferred — Phase 2 of notes)*: notes without a required page update. Likely a separate `book_notes` table. Deliberately sequenced after the simpler attached-notes version ships so real usage informs the design.
- Richer discovery features (recommendations, genres, ratings)

## Tech Stack

- **Framework**: Next.js (App Router)
- **Auth**: Supabase magic link auth
- **Database**: Supabase (Postgres)
- **Book data**: Google Books API
- **Styling**: Tailwind CSS

## Data Model

### `books` table
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| user_id | uuid | FK → auth.users |
| google_books_id | text | unique per user |
| title | text | |
| author | text | |
| cover_url | text | nullable |
| page_count | integer | nullable |
| status | text | `to_read` \| `currently_reading` \| `read`, default `to_read` |
| added_at | timestamptz | |

RLS: users can only read/insert/update/delete their own rows.

### `reading_progress` table *(designed, not yet implemented)*
| Column | Type | Notes |
|---|---|---|
| id | uuid | PK |
| book_id | uuid | FK → books.id |
| user_id | uuid | FK → auth.users |
| page | integer | the page reached at this log entry |
| note | text | nullable — optional reflection alongside the update |
| logged_at | timestamptz | when this entry was recorded |

RLS: same pattern as `books` — restricted to `auth.uid() = user_id`, checked directly on this table (not via a join to `books`).

Design decisions:
- **Page-based, not chapter-based** — lets us compute a percentage using the existing `books.page_count`.
- **History table, not a single column on `books`** — tracking progress *over time* was a deliberate choice; multiple rows per book, one per logged update.
- **`user_id` duplicated here, not inferred via join** — keeps RLS self-contained, matching the `books` pattern.
- **`note` is nullable** — most updates will be quick page bumps with no commentary.
- **MVP display: latest progress only, no history view** — show the most recent row per book on the existing BookCard. "Latest per book" will be computed in application code (fetch all rows, find the latest per book in JS), not via a SQL window function — a deliberate "boring and explainable" choice.

## File Structure

```
app/
  page.tsx              — root redirect
  shelf/page.tsx        — main shelf page (authed)
  login/page.tsx        — magic link login
  auth/callback/route.ts — auth callback handler
  api/books/search/     — Google Books search proxy
components/
  BookCard.tsx          — single book card (search + shelf variant)
  MyShelf.tsx           — shelf split into status sections
  SearchBar.tsx         — search input
  SearchResults.tsx     — search result grid
  Toast.tsx             — notification toast
lib/
  supabase.ts           — browser Supabase client
  types.ts              — shared TypeScript types
middleware.ts           — route protection
supabase/migration.sql  — full DB schema
```

## Build Log

### Session 1
- Initial Next.js + Supabase scaffold
- Magic link auth with route protection
- Google Books search API route
- Add books to a flat shelf (no categories)

### Session 2
- Added `status` column to `books` table (`to_read | currently_reading | read`)
- Added UPDATE RLS policy
- Added `ReadingStatus` type and `STATUS_LABELS` to `lib/types.ts`
- `BookCard` now shows a status `<select>` dropdown when rendered on the shelf
- `MyShelf` now groups books into three sections: Currently Reading → To Read → Read (empty sections hidden)
- Status changes are persisted to Supabase and updated optimistically in local state

### Session 4
- Added page-level reading progress tracking for `currently_reading` books
- Created `reading_progress` table in Supabase (history table — one row per update, not a single column on `books`) with RLS restricted to the owning user
- Added `ReadingProgress` type to `lib/types.ts`; added `progressMap` state (`Record<string, number>`) to shelf page, populated by fetching all progress rows and reducing to latest-per-book in JS
- `BookCard` now shows a controlled page number input + Update button for `currently_reading` books, plus a "Page X of Y (Z%)" display once progress exists; `handleProgressUpdate` inserts a new row and updates local state on success

### Session 5
- Planned `feature/book-page`: dedicated per-book detail page showing description (from Google Books API), reading status, full progress history, and notes attached to progress updates. Documented as Phase 2.6 in `LEARNING_PLAN.md`.
- Built Step 1: new API route `app/api/books/[googleBooksId]/route.ts` — fetches a single book's detail from Google Books API (same proxy pattern as search route, keeps API key server-side). Returns `{ description }` only.
- Session was primarily a learning session: covered destructuring (basic → function params → nested), TypeScript's role in function contracts, `NextRequest`/`NextResponse`, dynamic route segments, and the `export`-for-Next.js-discovery pattern. All documented in `docs/SYNTAX_NOTES.md` Topics 2–5.
- **Next:** Step 2 — make `BookCard` clickable with a `<Link>` to `/shelf/[book.id]` (shelf variant only)

### Session 6
- Built Steps 2 & 3 of `feature/book-page`: `BookCard` titles on the shelf are now clickable `<Link>`s; new page `app/shelf/[bookId]/page.tsx` fetches the book from Supabase and its description from the Step 1 API route, and renders a detail view with cover, title, author, status, and description.
- Hit and fixed a Next.js 16 breaking change: `params` in route handlers and page components is now a `Promise` and must be `await`-ed. The Step 1 API route (`app/api/books/[googleBooksId]/route.ts`) was written for Next.js 14 conventions and needed updating. Client-side pages use `useParams()` from `next/navigation` instead, which handles the async internally. Updated `docs/SYNTAX_NOTES.md` Topic 5 with both patterns.
- Surfaced a data-model distinction: `BookCard` receives `book.id` as the Google Books ID (used for deduplication checks), but navigation to the detail page requires the Supabase UUID. Fixed by adding an explicit `shelfId` prop to `BookCard` — passed from `MyShelf` as `book.id` (the Supabase row UUID) — rather than overloading one field to mean two different things.

### Session 8
- Completed Steps 4 & 5 of `feature/book-page`: detail page now shows full reading history (page, %, date, note) and a "Log progress" input with optional note textarea. Notes are stored in the existing `note` column on `reading_progress` — empty textarea sends `null`, not an empty string.
- Added toast confirmation on successful progress update, reusing the existing `Toast` component.
- Note input is only submittable alongside a page number — standalone notes are a deliberate future feature (separate `book_notes` table, deferred to Phase 2 per `PROJECT.md`).

### Session 7
- Moved progress logging from `BookCard` (shelf) to the book detail page — the detail page is now the single place to log and review progress. `BookCard` retains a read-only "Page X of Y (Z%)" display; the input, Update button, and `handleProgressUpdate` were removed from `BookCard`, `MyShelf`, and `app/shelf/page.tsx`.
- Detail page now shows last logged page + percentage above the input, and a full reading history log below — both driven by the `progress` state already fetched on load.
- Fixed dark background on detail page (and globally): removed the `prefers-color-scheme: dark` block from `globals.css` — the app isn't designed for dark mode and the override was making text unreadable on dark-mode systems.
- Used `.insert().select().single()` on the Supabase insert to get the created row back, enabling an optimistic prepend to `progress` state without a refetch.

### Session 3
- Fixed bug in `handleStatusChange` (`app/shelf/page.tsx`): now checks the error returned by Supabase `.update()` before patching local state. Previously a failed write would silently show the wrong status until the next page load. On error, a toast is now shown and local state is left unchanged.
- Fixed low-contrast email input text on login page: added `text-gray-900` to the input's Tailwind classes.
- Added "Clear results" button to shelf page: appears next to the search bar when results are showing, sets `searchResults` to `[]` on click.

### Session 9
- Repo health check: `main` was up to date with GitHub, no open PRs, but `npm run build` was failing TypeScript checks.
- Fixed `app/shelf/page.tsx` — `savedIsbns` build used `.filter(Boolean)` on a `(string | null)[]`, which TypeScript doesn't narrow to `string[]`. Replaced with an explicit type-predicate filter (`isbn is string`).
- Fixed `components/MyShelf.tsx` — building the `BookCard` prop from a shelf `Book` was missing `ratings_count` (added to `SearchResult` during the search-dropdown work, only used for sorting search results). Made `ratings_count` optional on `SearchResult` in `lib/types.ts` rather than inventing a fake value for shelf books, since `BookCard` never reads it.
- `npm run build` now passes cleanly. `npm run lint` still has 6 pre-existing errors (3× `setState`-in-`useEffect`, 2× `no-explicit-any`, 1× unescaped apostrophe) — not addressed this session, lint doesn't block the build.

### Session 10 (A4)
- Fixed stale results in the search dropdown (`components/SearchBar.tsx`, written by Osh). A slow response for an older search could replace the results for the current one.
- Each run of the typing effect now has its own `outOfDate` variable. The cleanup sets it to `true`, and the search checks it before updating the dropdown. Late results are still cached, because they're correct for their own search.
- Tested by making the `ps` response arrive 5 seconds late, with the fix on and off: the bug only appeared with it off.
