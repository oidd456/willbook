# How WillBook works

**How to read the flows:** each step is marked with the box it runs in. **Request** steps are trips between boxes, with what's sent and what comes back.

## System map

### Where code runs

**Browser** (files with `"use client"`):
- `app/shelf/page.tsx`
- `app/shelf/[bookId]/page.tsx`
- `app/login/page.tsx`
- `components/BookCard.tsx`
- `components/Discover.tsx`
- `components/MyShelf.tsx`
- `components/SearchBar.tsx`
- `components/SearchResults.tsx`
- `components/Toast.tsx`

**Next.js server** (`route.ts` files, `middleware.ts`, and pages without `"use client"`):
- `middleware.ts`
- `app/layout.tsx`
- `app/page.tsx`
- `app/auth/callback/route.ts`
- `app/api/books/search/route.ts`
- `app/api/books/[googleBooksId]/route.ts`
- `app/api/nyt/route.ts`

**Supabase** (not our code, a service we call):
- Auth: receives a code from us and returns a session, which is used to authenticate the user who is signing in.
- Postgres tables: `books`, `reading_progress`

**Google Books and NYT** (not our code):
- **Details of one book:** we provide the Google Books ID → our server adds the API key → it calls Google Books → if that fails, we return a 502 error → if not, we take the description out of the JSON and return it.
- **Search:** the browser sends `?q=` → our server rejects empty queries (400) → adds the API key → calls Google Books and waits → if it fails, 502 → parses the JSON → reshapes each result into a `SearchResult` → sorts by ratings → sends the list to the browser.

### Who talks to whom

| From | To | What's sent | Where |
|---|---|---|---|
| Browser | Next.js server | `GET /shelf` with the session cookies | `middleware.ts` |
| Browser | Next.js server | Search for a term | `app/shelf/page.tsx:78` |
| Browser | Next.js server | Search for a title and author (adding from Discover) | `app/shelf/page.tsx:108` |
| Browser | Next.js server | Search as the user types | `components/SearchBar.tsx:40` |
| Browser | Next.js server | Get the details of one book by its Google Books ID | `app/shelf/[bookId]/page.tsx:66` |
| Browser | Next.js server | Get the books in a chosen NYT list | `components/Discover.tsx:49` |
| Next.js server | Google Books | Search for the term in `q`, with at most 12 results | `app/api/books/search/route.ts:16` |
| Next.js server | Google Books | Get the details of one book by its Google Books ID | `app/api/books/[googleBooksId]/route.ts:13` |
| Next.js server | NYT | Get the books in the list named in `list` | `app/api/nyt/route.ts:10` |
| Next.js server | Supabase Auth | Exchange a code for a session | `app/auth/callback/route.ts:30` |
| Next.js server | Supabase Auth | Check whether the user is logged in (if not, redirect to login) | `middleware.ts:27` |
| Browser | Supabase Auth | Ask for a magic link for an email address | `app/login/page.tsx:17` |
| Browser | Supabase Auth | Ask who is logged in, to set `userId` | `app/shelf/page.tsx:33` |
| Browser | Supabase Auth | Ask who is logged in, before saving progress | `app/shelf/[bookId]/page.tsx:90` |
| Browser | Supabase Auth | Sign the user out and end the session | `app/shelf/page.tsx:138` |
| Browser | Supabase Postgres | Select the user's rows from `books` | `app/shelf/page.tsx:40` |
| Browser | Supabase Postgres | Select the user's rows from `reading_progress`, ordered by `logged_at` | `app/shelf/page.tsx:57` |
| Browser | Supabase Postgres | Insert a book from search into `books` | `app/shelf/page.tsx:89` |
| Browser | Supabase Postgres | Insert a book from Discover into `books` | `app/shelf/page.tsx:112` |
| Browser | Supabase Postgres | Update a book's status in `books` | `app/shelf/page.tsx:129` |
| Browser | Supabase Postgres | Select one book by its ID from `books` | `app/shelf/[bookId]/page.tsx:53` |
| Browser | Supabase Postgres | Select one book's rows from `reading_progress` | `app/shelf/[bookId]/page.tsx:72` |
| Browser | Supabase Postgres | Insert a row into `reading_progress` | `app/shelf/[bookId]/page.tsx:93` |

---

## Flow 1: Login

This flow lets the user log in and see their shelf.

### Part A: Asking for a link

1. **Request: Browser → Supabase Auth** (`app/login/page.tsx`, `signInWithOtp`)
   - Sent: the user's email address, and where to send them afterwards (`/auth/callback`)
   - Gets back: `error`. If it's empty, it worked.
   - Why? It lets the user sign in without a password.
2. **Supabase Auth → my email** (Supabase's code, not ours)
   - Sent: an email with the magic link, which has a token attached to it

### Part B: Clicking the link

1. **Request: Browser → Supabase Auth** (`/auth/v1/verify?token=...`)
   - Sent: the token from the link
   - Gets back: a 303 redirect to `/auth/callback`, with a code in the URL
   - Why? It checks that the magic link is valid and hasn't expired.
2. **Request: Browser → Next.js server** (`app/auth/callback/route.ts`)
   - Sent: the code
   - Gets back: see step 4
   - Why? The code has to be exchanged for a session, which identifies the user from then on.
3. **Request: Next.js server → Supabase Auth** (`app/auth/callback/route.ts`, `exchangeCodeForSession`)
   - Sent: the code, and the code verifier from the cookie
   - Gets back: `error`. If it's empty, the exchange worked and we have a session.
   - Why? It lets a user who clicked a valid magic link finish logging in.
4. **Next.js server → Browser** (the response to step 2)
   - Sent: a 307 redirect to `/shelf`, with `set-cookie` headers (added by `setAll`)
   - Why? The browser stores the session in cookies, so I'm now logged in.
5. **Request: Browser → Next.js server** (`/shelf`)
   - Sent: the session cookies
   - Gets back: the HTML for the shelf page
   - Why? So the logged-in user can see the shelf.
6. **Request: Next.js server → Supabase Auth** (`middleware.ts`, `supabase.auth.getUser()`)
   - Sent: the access token from my cookie
   - Gets back: `user`. If it's filled, I'm logged in and the request from step 5 is let through.
   - Why? To check that the user has a valid session.
7. **The shelf loads its data:** see Flow 3, Path 1.

### Hidden hops

- Steps 3 and 6 run from the server, so they don't show in the browser's Network tab.
- The `set-cookie` headers (added through `setAll`) and the `Authorization` header (which carries the access token) are added by the Supabase client, so our code doesn't show them directly.

### What protects this flow

- **What stops someone else logging in as me?** `signInWithOtp` sends the magic link to my email, so they'd need access to that. Also, when the link is requested, Supabase saves a secret in my browser as a cookie, called the code verifier. Exchanging the code for a session needs both the code and that cookie. So if someone opened my magic link in another browser, they wouldn't have the verifier and couldn't get a session.
- **What stops a logged-out person seeing `/shelf`?** `middleware.ts` checks for this. If `getUser` finds no logged-in user, they're redirected to the login page. However, the middleware only protects the page, not the data.
- **What stops a logged-in person reading my books?** RLS only returns rows that belong to the person asking. It looks at the token, not just the user ID in the query, and the only way to get a token is to go through the login process.

---

## Flow 2: Search

### Path 1: Typing

1. **[Browser]** The user types a letter into the search box. This text is called `value`.
   - If `value` has fewer than 2 characters, stop.
   - If `value` is already in the cache, show its saved suggestions and stop.
   - Otherwise wait 150ms, then go to step 2.
2. **Request: Browser → Next.js server** (`components/SearchBar.tsx`)
   - Sent: a URL with `q` set to `value`
   - Gets back: a JSON array of books, if it worked (made in steps 3 and 4)
3. **Request: Next.js server → Google Books** (`app/api/books/search/route.ts`)
   - Sent: a URL with `q` set to `value`, `maxResults` set to 12, and `key` set to the API key
   - Gets back: a response with a status and a body. If it worked, the body contains the books found.
4. **[Next.js server]** Parse the body as JSON, reshape each book to six fields, sort by ratings, and send the array back as the reply to step 2.
5. **[Browser]** Save the results in the cache, with `value` as the key. If the user has typed something else since, stop here. Otherwise show the first 6 as suggestions and open the dropdown (`setOpen(true)`).

### Path 2: Pressing Enter or clicking a suggestion

1. **[Browser]** One of two things happens:
   - The user submits the form. `handleSubmit` runs, and if `value` isn't empty it trims it, closes the dropdown and passes it to `onSearch`.
   - The user clicks a suggestion. `handleSelect` sets `value` to the book's title, closes the dropdown and passes the title to `onSearch`.
2. **[Browser]** `onSearch` is `handleSearch` from `app/shelf/page.tsx`, passed down as a prop.
3. **Request: Browser → Next.js server** (`app/shelf/page.tsx`)
   - Sent: a URL with `q` set to the search term
   - Gets back: a JSON array of books, if steps 4 and 5 worked
4. **Request: Next.js server → Google Books** (`app/api/books/search/route.ts`)
   - Sent: a URL with `q`, `maxResults` set to 12, and the API key
   - Gets back: a response with a status and a body. If it worked, the body contains the books found.
5. **[Next.js server]** Parse the body as JSON, reshape each book to six fields, sort by ratings, and send the array back as the reply to step 3.
6. **[Browser]** Parse the JSON into an array and store it as `searchResults`, which shows the books as a grid.

### How Path 2 differs from Path 1

| | Path 1: typing | Path 2: Enter or click |
|---|---|---|
| Cache | Checked first | Not used: it's a single event, not many requests in a row |
| Length check and 150ms wait | Yes | No |
| Shown as | Dropdown | Grid, and the dropdown closes |
| Number of results | 6 | All 12 |

### What protects this flow

- **Why does the browser call our `/api/books/search` route instead of calling Google directly?** Calling Google directly would expose our API key, and anyone could then use it to make their own requests.
- **Who can call `/api/books/search`?** Anyone, including people who aren't logged in.
- **What does the route trust about its input?** It checks that `q` isn't missing or empty (line 6). It trusts everything else: any length, any characters, and how often it's called.

---

## Flow 3: Shelf and status

### Path 1: Opening the shelf

1. **[Browser]** `BookShelfPage` runs for the first time. `userId` is `null` and `shelf` is `[]`, so the user sees "First book incoming". Both effects run after this.
2. **Request: Browser → Supabase Auth** (first effect, line 32, `getUser`)
   - Sent: the access token
   - Gets back: `data`, which has the user inside it. If `data.user` is filled, it worked.
3. **[Browser]** While that request is waiting, the second effect (line 71) runs `loadShelf` for the first time. It returns early because `userId` is still `null`, so `shelf` stays `[]`.
4. **[Browser]** The reply to step 2 arrives, and `setUserId` changes the state of `userId`.
5. **[Browser]** `BookShelfPage` runs again. `useCallback` builds a new `loadShelf` because `userId` changed. The second effect sees that `loadShelf` changed, and runs it.
6. **Request: Browser → Supabase Postgres** (`books`)
   - Sent: the access token, and a query for rows with my `userId`, newest first
   - Gets back: `data`, the list of books
7. **[Browser]** If `data` isn't `null`, it worked, and it's used to set `shelf`, `savedIds` and `savedIsbns`. If there's at least one book, the user now sees their books instead of "First book incoming". Their progress isn't showing yet, because `progressMap` hasn't been set.
8. **Request: Browser → Supabase Postgres** (`reading_progress`)
   - Sent: the access token, and a query for rows with my `userId`, oldest first
   - Gets back: `progressData`, the list of progress rows
9. **[Browser]** If `progressData` isn't `null`, it worked, and it's used to set `progressMap`. The user sees the same books, now with their progress.

### If loading fails

Nothing in `loadShelf` tells the user that something went wrong.

| What fails | What the code does | What the user sees |
|---|---|---|
| The books request | `data` is `null`, so `shelf`, `savedIds` and `savedIsbns` stay the same. It then still asks for progress. | "First book incoming", even if they have saved books. They could think their books are gone. |
| The progress request | `progressData` is `null`, so `progressMap` stays the same. | Their books, but with no progress. |

### Path 2: Changing a book's status

1. **[Browser]** The user picks a status in the dropdown in `BookCard`. `onChange` calls `onStatusChange` with the new status.
2. **[Browser]** That runs the small function `MyShelf` made for this book. It calls its own `onStatusChange` with `book.id` and the new status (`s`).
3. **[Browser]** That is `handleStatusChange` in `app/shelf/page.tsx`, which receives `bookId` and `status`.
4. **Request: Browser → Supabase Postgres** (`books`)
   - Sent: the access token, the new status, and the ID of the book to update
   - Gets back: `error`
5. **[Browser]** If `error` is empty, the code assumes the update worked. `setShelf` changes the status of that one book in the list.
6. **[Browser]** `BookShelfPage` runs again, because it owns `shelf`. So do the components below it: `MyShelf` and the `BookCard`s. The book moves to its new section.

### If the update fails

1. **[Browser]** `error` is filled, so `setToast` stores an error message and the function stops. `shelf` keeps its original state.
2. **[Browser]** `BookShelfPage` runs again. The user sees the error message, and the dropdown still shows the old status.

### What protects this flow

- **What stops someone changing the status of my books?** RLS. When the request arrives, RLS uses the access token to work out who is asking. The ID from the token must be the same as the `user_id` on the book's row for an update to happen.
- **What happens if it isn't?** No row changes. The request itself still ran without a problem, so `error` is empty. That's why step 5 is only an assumption.
