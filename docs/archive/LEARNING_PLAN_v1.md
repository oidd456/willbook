# Willbook — Learning & Build Plan

**Purpose:** This document tracks the deliberate process of turning Willbook from a working demo into a product I actually understand, one phase at a time. Update the checkboxes and notes as phases complete — this is a living doc, not a one-time spec.

**Context:** I built the initial version of Willbook quickly with Claude Code to test whether I could stand up a UI + database app. It works (auth, a Postgres database with row-level security, a Google Books API integration, a working reading-status workflow), but I don't yet understand *why* it works. This plan exists so that every future feature is also a learning unit, not just a shipped diff.

---

## How to use this doc

- Each phase has a **build output** (what gets shipped) and a **understanding checkpoint** (a test of whether I could explain it to someone else).
- Don't move to the next phase until the checkpoint is genuinely true, not just checked off.
- `docs/PROJECT.md` stays the source of truth for *what the app does*. This doc is the source of truth for *how I'm learning to build it*.

---

## Competency framework (added Session 9)

**Why this exists:** early checkpoints tested whether I could *explain* a design choice after seeing the finished code — recognition, not recall. That's necessary but not sufficient; it doesn't reliably build the ability to produce or independently audit code later. This section recalibrates what "understanding" means going forward.

**The three tiers, and where effort goes:**
1. **Read/reason fluency (the floor, applies to everything)** — for any code shown to me, I can explain what it does and why, and predict what changes if a piece is altered. This does *not* require blank-page recall of exact syntax (e.g. I don't need to memorize that `params` is a `Promise` in Next 15+ — I need to recognize it and know what `await` does there when I see it).
2. **Active production (for small, high-frequency patterns)** — conditionals, ternaries, ordinary `useState`/`useEffect` shapes, basic function signatures: things that recur constantly across the codebase. For these, I attempt writing the actual snippet myself, from a description of the requirement, *before* Claude shows the real implementation — even if my attempt is wrong. Typing it is what cements it; reading it a fifth time doesn't.
3. **Design judgment (the main event)** — data model tradeoffs, "store vs. fetch live," "why a history table not a column," failure-mode reasoning, security/RLS implications. This is where most session time should go, because it's the layer AI doesn't substitute for: it's exactly the judgment needed to verify AI-written code is actually right, not just plausible-looking.

**Practical effect on how sessions run:** most implementation code is still written by Claude — that's the speed lever for shipping Willbook features. But at design decision points I engage before being shown the answer, and for Tier 2 patterns I write the snippet first. Concepts already "covered" get re-tested cold in later sessions rather than assumed permanent once checked off.

---

## Phase 0 — Make the invisible visible

**Goal:** Understand the existing codebase before extending it. You can't be intentional about a system you can't picture.

**Build output:** A new `docs/HOW_IT_WORKS.md` — a plain-English mental model of the existing repo, written in my own words (with Claude's help), covering:
- What each top-level file/folder does and why it exists
- How a request flows through the app (e.g., what happens between clicking "sign in" and landing on `/shelf`)
- What Supabase Row Level Security (RLS) is doing and why it matters even though the frontend also checks auth
- Plain-language analogies for the non-obvious pieces (e.g., middleware as a "bouncer", RLS as the database's own bouncer)

**Understanding checkpoint:** I can explain, without looking at the code, what `middleware.ts`, `lib/supabase.ts`, and the RLS policies each do and why all three exist separately instead of just one of them.

**Status:** ✅ Complete (2026-06-20)

Walked the full request-flow spine with Claude in five slices: (A) login → magic link → callback → middleware → RLS, (B) shelf rendering and the data-down/actions-up pattern, (C) search proxy + the adapter pattern for external API shapes, (D) status changes and optimistic updates, (E) full synthesis. Checkpoint passed cold: traced the status-dropdown click hop-by-hop (BookCard → MyShelf → page.tsx → Supabase) from memory, no code in front of me.

---

## Phase 0.5 — File architecture and JS/TSX literacy

**Goal:** Close a gap surfaced after Phase 0's checkpoint: I can trace *what happens* (request flow, data down/actions up) but not yet *why the code is shaped the way it is* — neither the file/folder conventions Next.js imposes, nor the JavaScript/TSX syntax those files are written in. This phase exists because behavior-tracing and syntax/structure literacy turned out to be genuinely separate kinds of understanding, not the same skill at different zoom levels.

**Why this sits between Phase 0 and Phase 1, not folded into either:** Phase 0 was deliberately about behavior, not syntax — that trade-off was made on purpose but left a real gap. Phase 1 assumes I can read a diff and follow Claude Code's reasoning; that's not realistic yet without this.

**Approach:** Combined, not sequential — file architecture and JS/TSX syntax explained together, inline, anchored to real code already in the repo (not generic tutorials). Slower pace than Phase 0. Revisit the same files from Phase 0's slices, but this time stopping on syntax (`useState`, `async/await`, destructuring, `?.`/`??`, TSX itself) and structural conventions (what makes a file a "page" vs "component" vs "route handler", what `"use client"` means and why it's only on some files, what the App Router actually is) as they appear, rather than narrating behavior past them.

**Build output:** A `docs/SYNTAX_NOTES.md` (or a section in `HOW_IT_WORKS.md`) — a running glossary of JS/TSX patterns encountered, in plain language, with the actual line from this repo as the example. Grows over time rather than being written once.

**Understanding checkpoint:** Given a small unfamiliar snippet from this repo's style (not memorized, genuinely new), I can read it aloud line by line and explain what each piece does — not just what the function accomplishes overall.

**Status:** ✅ Complete (2026-06-21)

Covered: `lib/supabase.ts` line by line; full `app/shelf/page.tsx` — `useState`/`useEffect`/`useCallback` chain (including the "build vs. call" distinction and async ordering), JSX fundamentals (`{ }`, `&&`/`||` conditional rendering, `.map()`, `key`, the `0`-is-falsy gotcha), and the plain `async function` handlers (`async`/`await`, `try`/`finally`, object destructuring, template literals, the spread operator, the ternary, the functional setter form). File/folder architecture: `app/` folder-path-equals-URL-path routing, dynamic `[segment]` routes, `page.tsx` vs `route.ts`, why `middleware.ts` sits at the project root, and why `components/`/`lib/` are convention-only (no special meaning to Next.js).

Mid-phase finding: a stacked-operator snippet (`raw?.trim() ?? ""`) initially broke down — not a reasoning failure, but a missing contrastive vocabulary for `?:` / `?.` / `??` / `!`, which look related but aren't. Built a dedicated reference table (now at the top of `SYNTAX_NOTES.md`) grouping these by resemblance rather than encounter order. Retried the same snippet afterward and read it correctly end to end, including catching a self-correction on `??`'s semantics.

**Lesson for future phases:** when several new, visually-similar operators get introduced across separate moments rather than side by side, plan a deliberate contrastive recap before relying on them in combination — don't assume isolated correct usage means the symbols are securely distinguished from each other yet.

---

## Phase 1 — Working agreement with Claude Code

**Goal:** Make "explain as you build" the *default* behavior of every Claude Code session, not something I have to remember to ask for each time.

**Build output:** Updated `AGENTS.md` with rules that:
- Require Claude Code to state its approach and reasoning in plain language *before* implementing a non-trivial change
- Require a short Build Log entry appended to `docs/PROJECT.md` after each session (already informally happening — formalize it)
- Require new concepts/patterns/libraries to be flagged explicitly when first introduced, with a one-line explanation
- Bias toward boring, explainable solutions over clever ones, given the explicit goal of learning while building

**Understanding checkpoint:** I run one small change through Claude Code and the session unprompted (a) explains its approach first, (b) flags anything new, and (c) updates the Build Log — without me asking.

**Status:** ✅ Complete (2026-06-21)

`AGENTS.md` updated with a `learning-mode-rules` block: explain-before-coding, calibrate against `LEARNING_PLAN.md`/`SYNTAX_NOTES.md`, prefer boring/explainable solutions, flag new syntax *and* new combinations of familiar syntax (direct lesson from the Phase 0.5 `?.`/`??` stumble), don't silently introduce new libraries, Build Log entries after non-trivial changes, flag (don't auto-edit) `HOW_IT_WORKS.md` staleness, and don't silently fix drive-by bugs — flag and ask first. A "non-trivial" carve-out excludes mechanical changes (typos, formatting, styling-only tweaks) from the ceremony.

Checkpoint run against the `handleStatusChange` bug fix (Session 3). All three behaviors fired unprompted: (a) approach explained in plain language before any code was written, including why this solution mirrors `handleAdd`'s existing pattern; (b) new-syntax flag correctly fired as a negative — explicitly noted nothing new was introduced rather than staying silent; (c) Build Log entry appended to `docs/PROJECT.md` without being asked. Checkpoint passes.

---

## Phase 2 — Re-scope the next feature as a learning unit

**Goal:** Establish the repeatable loop for every feature from here on: design → build → read → integrate.

**Candidate feature:** Page-level reading progress tracking (re-scoped from journal/notes — see `docs/PROJECT.md` Post-MVP section for reasoning). Data model designed in a separate planning session; build is the next step.

**The loop (repeat for every feature going forward):**
1. **Design on paper first** — sketch the data model (new table? new columns? new RLS policy?) and the user flow, before any code is written. This is where I get to push back, ask "why this shape and not another," and build the muscle of thinking in data models.
2. **Build** — Claude Code implements it, following the Phase 1 working agreement.
3. **Read the diff together** — before merging, walk through what changed and why.
4. **Explain it back** — I summarize, in my own words, what the feature does end-to-end. If I can't, that's a signal to slow down, not skip ahead.
5. **Update the mental model doc** — add any new concept introduced to `docs/HOW_IT_WORKS.md`.

**Understanding checkpoint:** For the progress tracking feature specifically, I can explain the data model decisions made (why a history table and not a column on `books`, why `user_id` is duplicated, why page-based and not chapter-based) and the MVP display approach (latest-per-book in application code, not SQL).

**Build steps:**
- [ ] Step 1 — Database migration: create `reading_progress` table + RLS in Supabase
- [x] Step 2 — Type definitions: add `ReadingProgress` type to `lib/types.ts`
- [x] Step 3 — Fetch progress data in `app/shelf/page.tsx`; compute latest-page-per-book in JS
- [x] Step 4 — Add `progressMap` state (`Record<string, number>`) to shelf page
- [x] Step 5 — Pass progress down through `MyShelf` → `BookCard` as props
- [x] Step 6 — Progress UI on `BookCard`: controlled page input + Update button + "X of Y (Z%)" display
- [x] Step 7 — `handleProgressUpdate` handler: insert new row, update local state on success

**Status:** ✅ Complete (2026-06-22)

---

## Phase 2.5 — Language and abstraction foundations

**Goal:** Build genuine fluency in the syntax and higher-level concepts that appear throughout this codebase. Phase 0.5 covered syntax at a survey level; this phase goes deeper and fills the gaps that have surfaced since. The goal is to reach a point where no line in this repo is opaque — you can read it cold, name every piece, and explain what it does and why.

**Why this sits before Phase 3:** Phase 3 (production hygiene) involves reading error messages, understanding environment config, and following a deploy pipeline. All of that requires fluency in the concepts below. Building on a shaky foundation produces confusion, not understanding.

**Approach:** One concept per session, anchored to real lines from this codebase. For each concept: explain the idea, show it in the repo, then have Osh read a new instance cold and explain it back. No moving on until the cold read is clean. Each completed topic gets an entry in `docs/SYNTAX_NOTES.md`.

**Curriculum (work through in order — each builds on the previous):**

| # | Topic | What it covers |
|---|---|---|
| 1 | The module system | `import`/`export` — how code in one file gets used in another, named vs default exports, `import type` |
| 2 | TypeScript's type system | Interfaces, generics (`Book[]`, `Record<string,number>`, `Set<string>`), union types (`string \| null`), the `?` family (all four roles), types vs values |
| 3 | Arrow functions — all forms | Type form `(page: number) => void` vs code form `(page) => setPage(page)`, inline vs block body, `async` arrow functions |
| 4 | Destructuring | Object destructuring, array destructuring, destructuring in function parameters, nested destructuring |
| 5 | Callbacks and higher-order functions | Functions as values, passing a function as an argument, why every `onAdd`/`onStatusChange` prop works this way |
| 6 | Array methods | `.map()`, `.filter()`, `.forEach()` as applications of callbacks — what each returns and when to use which |
| 7 | `async`/`await` and Promises | What asynchronous means, what a Promise is, why JavaScript needs this, how `await` pauses execution |
| 8 | React's rendering model | What triggers a re-render, how `useState` causes React to re-run the component function, what the virtual DOM is doing |
| 9 | The client/server boundary | What `"use client"` means, what runs in the browser vs the server, why the split exists and what it protects |
| 10 | Environment variables | What `process.env` is, why secrets don't live in code, what `NEXT_PUBLIC_` means and why it matters |

**Understanding checkpoint:** Given any file in this repo, Osh can read it line by line — naming every syntax construct, explaining what it does, and identifying which higher-level abstraction it expresses — without prompting.

**Status:** 🔵 In progress

---

## Phase 2.6 — Book detail page

**Goal:** Build a dedicated per-book page that a user can open from their shelf, showing book info, description, reading status, progress history, and notes attached to progress updates.

**Why this sits before Phase 3:** It's the next feature in the backlog, it exercises dynamic routes in practice for the first time (covered in theory in Phase 0.5), and it introduces no new concepts beyond what Phase 2.5 is already covering — so it reinforces rather than overloads.

**New concepts introduced:**
- Dynamic route segments in practice: `app/shelf/[bookId]/page.tsx` and `app/api/books/[googleBooksId]/route.ts`
- `Link` from `next/link` for client-side navigation (vs a plain `<a>` tag)
- Reading URL params inside a page component via the `params` prop

**Build steps:**
- [x] Step 1 — New API route `app/api/books/[googleBooksId]/route.ts`: fetches a single book's full detail (including description) from Google Books API
- [x] Step 2 — Make `BookCard` clickable: wrap title in a `<Link>` to `/shelf/[book.id]` (shelf variant only)
- [x] Step 3 — New page `app/shelf/[bookId]/page.tsx`: fetches book from Supabase + description from Step 1 API, renders detail view
- [x] Step 4 — Progress history on detail page: fetch all `reading_progress` rows for this book, display as a log
- [x] Step 5 — Notes on progress updates: add optional note textarea to the progress input; pass note through to `handleProgressUpdate` insert

**Understanding checkpoint:** I can explain why `/shelf/[bookId]` is a separate file from `/shelf/page.tsx`, how `bookId` gets from the URL into the component, and why the description fetch goes through our own API route rather than calling Google Books directly from the browser.

**Status:** ✅ Complete (2026-07-04)

---

## Phase 3 — Production hygiene

**Goal:** Address the unglamorous parts a demo skips but a real product needs.

**Build output (work through as relevant, not necessarily in order):**
- [ ] Confirm environment variable / secrets handling is correct and I understand what each variable is for
- [ ] Add error handling for the non-happy-path (e.g., Google Books API is down or rate-limited)
- [ ] Set up a basic deploy pipeline (Vercel is the natural fit for Next.js) and understand what "deploying" actually does step by step
- [ ] Add lightweight testing — not full TDD, just enough coverage that I trust a change hasn't silently broken the shelf

**Understanding checkpoint:** I can explain what happens, end to end, from `git push` to the live app updating — and what would break if a step were skipped.

**Status:** ⬜ Not started

---

## Open questions / parking lot

*(Things noted along the way that don't block the current phase but shouldn't be forgotten.)*

*(empty — no open items)*

---

## Build log

*(Append a dated entry each time a phase or sub-step completes — mirrors the Build Log style already used in `docs/PROJECT.md`.)*

- **2026-06-20** — Plan created.
- **2026-06-20** — Phase 0 complete. Walked the full app via request-flow tracing (auth → shelf render → search/add → status change → synthesis). Found and logged a real bug (silent optimistic-update failure) while tracing Slice D — caught it myself during the explain-back checkpoint, not handed to me.
- **2026-06-20** — Added Phase 0.5. Post-Phase-0 reflection surfaced a real gap: request-flow tracing didn't build file-architecture or JS/TSX syntax literacy. Inserted as its own phase rather than retrofitting Phase 0, since it's a genuinely different skill.
- **2026-06-21** — Phase 0.5 session 1. Covered `lib/supabase.ts` fully; `useState`/`useEffect`/`useCallback` chain in `app/shelf/page.tsx` (multiple corrected passes before landing the full async sequence cleanly — including a self-caught filtering error during the MyShelf trace); JSX fundamentals (`{ }`, `&&` conditional rendering, `.map()`, `key`). Created `docs/SYNTAX_NOTES.md` as the running glossary called for in the phase's build output.
- **2026-06-21** — Phase 0.5 complete. Covered plain async function handlers, full file/folder architecture (routing, dynamic segments, page.tsx vs route.ts, middleware/components/lib placement). Checkpoint snippet initially exposed a real gap — stacked unfamiliar operators (`?.`, `??`) read incorrectly on first attempt despite each being understood in isolation. Built a contrastive operator reference table to fix it; retried the same checkpoint snippet and passed cleanly.
- **2026-06-21** — Phase 1 build output complete. Updated `AGENTS.md` with a learning-mode rules block covering explain-before-coding, doc-calibrated explanations, boring-over-clever bias, new-syntax *and* new-combination flagging, no silent dependency additions, Build Log discipline, and flag-don't-fix-silently for drive-by bugs. Checkpoint itself still pending a real Claude Code session.
- **2026-06-21** — Reconciled repo copy of this file (which had been committed before Phase 1's final update landed) with the actual final session state. Lesson: claude.ai chat can read this repo via project search but cannot write to it — updates have to be manually committed or done via Claude Code, so periodic reconciliation like this may be needed when work happens primarily in chat.
- **2026-06-21** — Fixed the parking lot bug: `handleStatusChange` now checks for a Supabase error before patching local state, and shows a toast on failure. Parking lot cleared.
- **2026-06-22** — Phase 2 complete. Built reading progress tracking end-to-end: Supabase table + RLS, `ReadingProgress` type, fetch + latest-per-book map in shelf page, controlled page input + "Page X of Y (Z%)" display on `BookCard`, insert handler following the same error-check pattern as `handleStatusChange`. All 7 build steps completed and manually verified in browser (progress display, two updates, both rows confirmed in Supabase).
