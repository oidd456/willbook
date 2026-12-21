# Willbook — Learning Plan (v2, restarted 2026-12-12)

> v1 (June–July 2026, Phases 0–2.6) is archived at `docs/archive/LEARNING_PLAN_v1.md`. Its hard-won lessons are carried forward at the bottom of this file.

---

## ▶ Start here (update at the end of every session)

**Where we are:** Phase A (Re-entry). A2 is done (cold narration passed 12-20). A3's work is done; only its "done when" check is left (cold, first thing next session).
**Last session:** 2026-12-20, A2 close and A3 Flow 2: Search:
- Narrated login cold, hop by hop: passed. Still missed twice: the token travels to Supabase in the `Authorization` header, and RLS trusts the token, not the `user_id` filter.
- A3 Part 1: added `console.log`s and predicted the box (Console = browser, terminal = server). Found the 2-character guard and the cache myself.
- A3 Part 2: traced both search paths. `onSearch` *is* `handleSearch`, passed down as a prop (not a function that calls another).
- A3 Part 3: traced the search route with "dune" value by value, then checked it against real data in the terminal.
- Learned: a hop is a request between boxes (plus its reply); JSON is always text, and each request turns objects into text and back; a `fetch` gets data, and the browser builds the screen itself.
- Wrote Flow 2 in `HOW_IT_WORKS.md` as one numbered list per path (`[Browser]`/`[Server]` steps and `REQUEST` steps).
- Found two real issues (both in the parking lot): stale dropdown results (fix in A4) and API routes open to logged-out visitors (proven in incognito; fix in Phase B).

**Next session:**
1. **A3 "done when" check, cold:** (1) Enter on "dune": every box crossing and what's sent; (2) why `/api/books/search` exists and what it doesn't protect; (3) trace line 26 when `authors` is missing entirely.
2. Start A4, Flow 3: Shelf and status (see Phase A). Includes fixing the stale-dropdown bug with an effect cleanup.
**Open questions for Osh:** none.
**Habit to build:** predictions should be concrete values ("12", not "the number of objects"). Use three sources: code, Network tab, terminal.

*If you've been away for a while, read only this box and the Phase you're in. Nothing else is needed to restart.*

---

## 1. The goal

**End goal:** be able to build, ship and maintain production-ready web (and later mobile) apps on my own, with AI as my engineering partner, for real users, securely.

**What "able to" means:** not writing everything from a blank page. It means I can:
- **direct**: write a clear spec and judge whether a proposed design is right;
- **verify**: read AI-written code, predict what it does, and catch when it's wrong, especially around security and data;
- **maintain**: come back after months, find my way around, and fix what breaks.

**How this plan gets there:** a fixed **concept map** (section 3) says *what* I need to learn. WillBook decides the *order*, because each phase gives a real reason to learn the next concept. Every phase ends in a checkpoint I pass **without AI**.

---

## 2. How Claude works with me: two roles

Claude is both my **teacher** and my **partner engineer**. The detailed rules live in `AGENTS.md` (loaded automatically every session). In short:

- **When the two roles conflict, teaching wins.** Shipping faster with code I can't explain is a net loss for this project.
- **The exception is anything marked *Delegate*** on the concept map. For those, Claude just builds it and tells me in one line what it did.
- Claude **tells me which area of the map we're on** at the start of each session, so I never lose my place.

### Three questions for every piece of code
If I can't answer all three, we stop and fix that before moving on.
1. **Where does this run?** Browser, Next.js server, proxy, or Supabase/Postgres.
2. **Who can see or call it?** Anyone on the internet, logged-in users, only the owner, only the server.
3. **What does it trust?** Which inputs it takes on faith, and who checks them.

### Depth levels: how deep to go on each area
- **Own**: I can explain it cold, make the design decision myself, and spot AI mistakes in it. For anything where a mistake is dangerous or expensive.
- **Understand**: I can read it fluently, predict changes, and write small common patterns myself. Claude writes most of it.
- **Delegate**: I know what it's for and where it lives. Claude builds it; I don't study the details.

---

## 3. The concept map (the curriculum)

Status key: ⬜ not started · 🟡 seen before, needs a cold re-test · 🟢 passed cold (date) · 🔵 in progress

Everything I covered in v1 starts at 🟡, because months have passed. It moves to 🟢 only after a cold re-test, not a recognition check.

| # | Area | Depth | I can... | Where WillBook teaches it | Status |
|---|---|---|---|---|---|
| 1 | How the web works | Own | Explain request → response; say what runs in the browser vs the server; read the browser Network tab | Phase A, all flows | 🔵 A2 (12-19): traced login in the Network tab; request = method/URL/headers/body, response = status/headers/body; a redirect is a new request. A3 (12-20): hop = request between boxes; JSON is text, objects are turned into text and back at each request; a `fetch` gets data, not HTML. Cold re-test in A3 check |
| 2 | JavaScript/TypeScript core | Understand | Read modules, types, arrow functions, destructuring, callbacks, array methods, async/await and Promises | Phase A: one function traced value by value each session (A3–A5); A✓ checkpoint | 🔵 A3 (12-20): traced the search route value by value (`.map` with `({ … })`, `\|\|` vs `??`, `?.` + `??`, `.sort` comparator, `res.ok`, `res.json()`), checked against real data. Cold re-test in A3 check |
| 3 | React | Understand | Predict what triggers a re-render; explain state vs props vs effects; follow data down, actions up | Phase A flows 3–4 | 🟡 re-tested 12-12: state and actions-up not retained. A3: functions passed as props (`onSearch` = `handleSearch`) took two tries |
| 4 | Next.js | Understand | Tell server code from client code (`"use client"`); explain routing, route handlers and the proxy | Phase A flows 1–2, Phase B | 🔵 A2 (12-19): file-based routing, `page.tsx` vs `route.ts`, `"use client"` = runs in browser, middleware `matcher`. A3: proved `/api` isn't covered by the matcher (incognito test). Cold re-test pending; `app/page.tsx`/`layout.tsx` (server components) saved for A4 |
| 5 | Data and SQL/Postgres | Own | Model tables, write migrations, explain why the schema is shaped how it is | Phase A flow 3, Phase B | 🟢 history-table reasoning (12-12); 🟡 duplicated `user_id` (said "efficiency"; main reason is a self-contained RLS rule); ⬜ migrations |
| 6 | Authentication | Own | Trace magic link → callback → cookie → session → proxy check | Phase A flow 1 | 🟢 login trace narrated cold (2026-12-20). 🟡 the `Authorization` header carries the token to Supabase (missed twice 12-20): re-test in A4 |
| 7 | Authorisation (RLS) | Own | Write RLS policies and *prove* them with two test users | Phase B | 🔵 read the live policies 12-12; A2: RLS trusts the token, not the `user_id` filter; middleware protects pages, not data. Never proven with two users |
| 8 | Secrets and input validation | Own | Say which keys are safe in the browser (`NEXT_PUBLIC_`) and which aren't; validate inputs with Zod | Phase A flow 2, Phase B | 🔵 learned `NEXT_PUBLIC_` rule and silent `undefined` 12-12. A3: Google key stays on the server, but anyone can *use* it through our open route (parking lot). Cold re-test later |
| 9 | Git, deploys and environments | Own | Branch → PR → merge; trace `git push` → live app; separate dev/prod; roll back | Phase C | 🔵 first full branch → PR → merge → pull cycle 12-12; ⬜ deploys |
| 10 | Testing and CI | Understand | Write one test that would catch a real break; explain what CI runs and why | Phase D | ⬜ |
| 11 | Observability | Understand | Find out *why* something broke in production (error tracking, logs) | Phase D | ⬜ |
| 12 | Mobile / PWA | Delegate → Understand | Make the app installable; know when native would be worth it | Phase G | ⬜ |
| 13 | Working with AI | Own | Write a spec; review a diff; debug before asking; spot plausible-but-wrong code | Every session | 🔵 A2: three sources: code (what I asked for), Network tab (what happened), library docs (what the library does for me). A3: proved a security claim with a test (incognito), not by reading |
| 14 | Designing a new app | Own | Turn an idea into a spec, design the data model and security rules before code exists, and break the work into small checkable steps | Phase F (capstone); started in Phase B (security rules) | ⬜ |

*Styling (Tailwind/CSS), config files and boilerplate are **Delegate** throughout.*

---

## 4. Phases

Task-level detail is written **only for the current phase and the next one**. Later phases stay at goal level until we reach them, because detailed tasks for weeks ahead would be wrong by then.

At about 10–12 hrs/week (raised from 6–8 on 2026-12-19): four or five 2-hr sessions plus the weekly no-AI check. **Add sessions rather than lengthening them**, because recall depends on the gaps between them; spend some of the extra time re-tracing earlier flows cold rather than only on new material. Rough timings are in brackets. They're estimates: A2 ran about twice as long as planned.

### Phase A — Re-entry: rebuild the map on code I already have (~2–3 more weeks after A2 at 10–12 hrs/week)

**Goal:** before building anything new, trace the four existing flows end to end until I can explain WillBook without looking at the code. This rebuilds areas 1–6 on familiar ground.

**Main output:** `docs/HOW_IT_WORKS.md`, a single system diagram (Browser ↔ Next.js server/proxy ↔ Supabase, and Google Books), plus one short section per flow, **written in my own words**. Every later change gets placed on this diagram. (v1 planned this doc but it was never committed to the repo. This time it lives here.)

**Context (added after A2):** I didn't write any of WillBook's code; Claude did. My JavaScript reading is weak, and my instinct is to read code top to bottom like a Python script. Most of WillBook is *reactions* instead: code that waits and runs when something triggers it (a request arrives, I click, a response comes back, the page appears, state changes, a library calls my function). Flow tracing alone doesn't fix this, so A3–A5 add two more parts.

**Session format for A3–A5 (three parts):**
1. **Write first (small):** I add a `console.log` or two myself, then predict *where* the output appears (browser DevTools Console = browser box; `npm run dev` terminal = server box) and *when* (page load? click?). Then I run it. This lets me check "which box?" and "what triggers it?" myself.
2. **Trace the flow:** as in A2. For every function, answer "which box?" and "what triggers it?" *before* reading its code.
3. **Trace one function value by value:** pick one 10–20 line function and, with a concrete example input, write down what each variable holds after each line. Check with `console.log`. Any line I can't trace is a syntax gap: cover that pattern then, and add it to `docs/SYNTAX_NOTES.md`.

The syntax target is finite: the ~15 patterns WillBook uses (`const` and destructuring, arrow functions, `async`/`await`, `fetch` → `res.json()`, `.map`/`.filter`/`.sort`, `?.`/`??`/`||`, template strings, spread `{ ...b }`, `import`/`export`, type annotations, JSX `{…}` and `&&`, `useState`, props). Goal by A✓: *read* them fluently. Writing fluency comes in Phase B onward.

| Session | Focus | Map areas | Done when |
|---|---|---|---|
| A1 | **Setup and audit.** Get it running locally; check env vars; check `reading_progress` RLS in the Supabase dashboard; cold re-test across the map to set honest statuses; sketch the empty diagram | 1, 8, 13 | App runs; statuses updated; audit findings listed in the parking lot |
| A2 | **Flow 1: Login.** Magic link → `auth/callback` → cookie → `middleware.ts` → `/shelf` | 1, 4, 6 | I narrate it hop by hop with no code open |
| A3 | **Flow 2: Search.** SearchBar → our API route → Google Books → back to the screen. Covers async/await and Promises, and why the API key stays on the server. **Write:** a `console.log` in `SearchBar.tsx` and in `api/books/search/route.ts`; predict where each appears. **Trace:** the search route's `GET` with the query "dune" (`query`, `url`, `res`, `data`, `items` after `.map` and `.sort`) | 1, 2, 4, 8 | I can say where each line runs and why the proxy route exists; I trace the search route's values correctly |
| A4 | **Flow 3: Shelf and status.** Page load → Supabase query → RLS → render; status dropdown → update → error handling. Also: why `app/page.tsx` and `app/layout.tsx` have no `"use client"`. **Write:** `console.log`s in the `useEffect` and in the component body; predict how many times each prints and when. **Trace:** `handleStatusChange` with an example book, including `setShelf(prev => prev.map(…))` | 3, 5, 7 | I predict a re-render correctly and explain what RLS blocks; I trace `handleStatusChange` correctly |
| A5 | **Flow 4: Detail page and progress.** Dynamic route → fetches → insert → optimistic prepend. **Write:** a small change of my choosing in the detail page (with Claude reviewing, not writing). **Trace:** `handleProgressUpdate` in `app/shelf/[bookId]/page.tsx` with an example page number and note | 2, 3, 4 | I trace the flow and `handleProgressUpdate` cold |
| A✓ | **Checkpoint (no AI):** draw the system diagram from memory; explain all four flows; trace an unseen WillBook function value by value; make one small change myself (e.g. show the date a book was added on its card) | 1–6 | All four done unaided |

### Phase B — Make it safe (~1 week)
**Goal:** nobody can read or change anyone else's data, no secrets leak, and bad input is rejected.
- Put `reading_progress` into `supabase/migration.sql` so the whole schema lives in the repo.
- Prove RLS on both tables with two test users (A can't read, update or delete B's rows).
- Validate inputs on both API routes with Zod.
- Search the repo, git history and the built bundle for keys.
- Upgrade `next` to clear the critical `npm audit` findings (see parking lot), then re-run `npm audit` and `npm run build`.
- Rename `middleware.ts` → `proxy.ts` if Next 16 requires it (check the Next.js docs first).
- **Checkpoint (no AI):** explain, for every table and route, who can do what and what enforces it.

### Phase C — Ship it (~1 week)
**Goal:** WillBook is live, with separate dev and prod, deploys from Git, and I can roll back.
Vercel deploys from GitHub; a separate dev Supabase project; migrations tracked in the repo. **Checkpoint:** explain `git push` → live app, step by step, and what breaks if a step is skipped; do a rollback.

### Phase D — Keep it running (~3–5 days)
**Goal:** I find out when it breaks, and a broken change can't sneak in.
One test on the core shelf flow, CI on every push, and error tracking. **Checkpoint:** a deliberately broken change fails CI; a deliberate error shows up in error tracking.

### Phase E — Real users (~2 weeks, overlaps D; paced by real users, not by my hours)
**Goal:** 3–5 people who aren't friends or family use it for real.
A privacy page, account and data deletion, and recruiting users. **Checkpoint:** delete a test account and show its data is gone; collect real feedback.

### Phase F — Capstone: a new app from scratch (~2–3 weeks; added 2026-12-19)
**Goal:** prove the *direct* part of the end goal. Phases A–E teach me to understand, secure, ship and maintain an app AI already built; none of them start from a blank page. This phase does.
- **Scope:** small on purpose. Same stack (Next.js, Supabase, Vercel), so the blank page is the only new thing. One or two tables, auth, one core feature, deployed.
- **I write:** the spec (what it does, what "done" means), the data model, the RLS policies, and a feature plan broken into small steps.
- **Claude builds** each feature from my spec, one small step at a time. **I review, test and deploy** each step, using everything from A–D.
- **Rule for the whole phase:** write the parts that carry meaning (spec, data model, security rules, core logic, fixes, tests); delegate the wiring (boilerplate, config, styling, repetitive UI). For anything I accept, I could have written a rough version myself with the docs open.
- **Checkpoint:** the app is live with a dev/prod split, RLS proven with two users, one test in CI, and I can explain every design decision and why I made it. Detailed tasks get written when we reach this phase.

### Phase G — Mobile (later)
**Goal:** make WillBook installable as a PWA. Decide on native mobile only from real usage signals.

---

## 5. The session loop

1. **Orient (2 min):** Claude reads "Start here" and names the phase, session and map areas.
2. **Recall warm-up (5 min):** three questions on the *previous* session, answered from memory with no notes. One is always a syntax question ("what does this line produce?"), drawn from the pattern checklist in `docs/SYNTAX_NOTES.md`. Repeated recall is what stops knowledge fading between sessions (added after A1 showed most v1 knowledge had faded).
3. **Spec and plan:** what we're doing, why, and what "done" looks like. I challenge it.
4. **Build or trace in small steps:** I predict before each step runs. No step is bigger than I can explain in the same session.
5. **Try first:** when something breaks, I spend about 10 minutes debugging before asking Claude.
6. **Prove it:** run the session's "done when" check.
7. **Explain back:** I explain what we did; Claude corrects me.
8. **Close (5 min):** update "Start here", the map statuses, and a Build Log entry in `PROJECT.md` if code changed.

Security-relevant changes (auth, RLS, API routes, secrets) also get a **fresh-session review**: a new Claude session, or `/security-review`, asked "what can a malicious user do?"

---

## 6. Weekly no-AI check

About 15 minutes, once a week, with no AI: explain one flow out loud, or make one small change unaided. This is the honest progress meter. If it goes badly, slow down next week.

| Date | What I tried | How it went | Adjustment |
|---|---|---|---|
| | | | |

---

## 7. Lessons carried forward from v1

- **Recognition isn't recall.** Explaining code I've just been shown is weaker than producing or re-explaining it cold later. Checkpoints are cold.
- **Behaviour tracing and syntax literacy are different skills.** Phase 0 built the first but not the second, which is why each Phase A session covers both.
- **Visually similar operators need side-by-side teaching** (`?:` / `?.` / `??` / `!`). Familiar pieces used together for the first time are a separate trap.
- **Docs written outside the repo get lost.** `HOW_IT_WORKS.md` and `SESSION_LOG.md` were planned in chat but never committed. **The repo is the only home for learning docs**, kept up to date by Claude Code.
- **Code doesn't belong in iCloud (A1).** iCloud offloaded `node_modules` and parts of `.git`, which broke the dev server. Git and GitHub are the backup; projects live in `~/Developer`.
- **Libraries hide hops (A2).** Reading our code couldn't reveal the `set-cookie` (added via a callback) or the `Authorization` header (added by the Supabase client). Code shows what I asked for; the Network tab shows what actually happened.
- **Plans drift from reality.** v1's Phase 2 marked "complete" while its migration step was unchecked, and `reading_progress` really is missing from `migration.sql`. "Start here" gets updated every session for this reason.

---

## 8. Parking lot

*Things noticed along the way that don't block the current phase. Format: what's wrong, why it matters, and when to deal with it.*

- **`reading_progress` isn't in `supabase/migration.sql`.** It was created in the dashboard, so the schema can't be rebuilt from the repo. **Checked in A1 (2026-12-12):** RLS is on, with one policy `own rows only` (`cmd = ALL`, `auth.uid() = user_id` on both `qual` and `with_check`). Secure, but broader than the app needs (the app never updates or deletes progress rows), and it doesn't check `book_id`. Fix in Phase B: add the table and policy to `migration.sql`, decide whether to narrow the policy (least privilege vs. account deletion in Phase E), and think through the `book_id` gap.
- **`middleware.ts` is deprecated in Next 16** (confirmed by the dev-server warning in A1; the new name is `proxy.ts`). Rename in Phase B, after reading the Next.js docs in `node_modules/next/dist/docs/`.
- **`npm audit` reports 20 known vulnerabilities, 2 critical (found in A1, 2026-12-12).** The critical one is `next` itself (16.2.4); the fix is 16.5.1, a minor upgrade. It also fixes `postcss` and `sharp`. Most of the rest are dev-only tools (eslint and friends). Low risk while the app only runs locally, but it **must be fixed before deploying**. Fix in Phase B: learn to read an advisory, upgrade, re-run the build. Don't use `npm audit fix --force`.
- **Discover tab broken: no NYT API key (found in A1, 2026-12-12).** `app/api/nyt/route.ts` reads `NYT_BOOKS_API_KEY`, which isn't in `.env.local`, so the route returns 502. The NYT developer portal now rejects sign-ups ("email has not been allowlisted"). The key was never committed to git, which is good. Decide in Phase E, with real users: retry with an old email, switch to another book-list source, or remove the tab. Related: `PROJECT.md` doesn't mention the Discover tab (or the finish-estimate and search-dropdown work), so its feature list and file structure need a refresh.
- **API routes are callable by anyone, including logged-out visitors (found in A3, 2026-12-20).** The middleware `matcher` only covers `/shelf` and `/login`, so `/api/books/search` has no login check. Proven in A3: a logged-out incognito window got real JSON results. Nobody can *see* the Google key, but anyone can *use* it through our route and use up our quota, breaking search for real users. `/api/books/[googleBooksId]` and `/api/nyt` are likely open the same way (not yet checked). Low risk while local-only; **must be fixed before deploying.** Fix in Phase B alongside Zod validation: require a logged-in user inside each route and/or add a rate limit (decide which, and why).
- **Search dropdown can show stale results (found in A3, 2026-12-20).** Each keystroke (after the 150ms debounce) starts a Google request that takes ~2s, so several overlap and can finish out of order (the log showed `?q=ps` finishing after `?q=psl`). The typing `useEffect` in `components/SearchBar.tsx` calls `setSuggestions` for every response without checking it's still for the current `value`, so the dropdown can show results for an older query and change under the cursor. The cache is fine (each response is stored under its own key). Low impact, no data or security risk. Fix in A4: ignore out-of-date responses using the effect's cleanup function (Osh writes it).
- **6 lint errors left over from earlier work** (3× setState-in-useEffect, 2× `any`, 1× unescaped apostrophe). They don't block the build. Good small "try it myself" exercises later.
