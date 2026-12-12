# Willbook — Learning Plan (v2, restarted 2026-12-12)

> v1 (June–July 2026, Phases 0–2.6) is archived at `docs/archive/LEARNING_PLAN_v1.md`. Its hard-won lessons are carried forward at the bottom of this file.

---

## ▶ Start here (update at the end of every session)

**Where we are:** Phase A (Re-entry), session A1 not yet started.
**Last session:** 2026-12-12: restart planning. Wrote this v2 plan.
**Next session:** A1, Setup and audit (see Phase A).
**Open questions for Osh:** none.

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
| 1 | How the web works | Own | Explain request → response; say what runs in the browser vs the server; read the browser Network tab | Phase A, all flows | 🟡 |
| 2 | JavaScript/TypeScript core | Understand | Read modules, types, arrow functions, destructuring, callbacks, array methods, async/await and Promises | Phase A, every file | 🟡 (topics 1–5 in `SYNTAX_NOTES.md`; async not yet) |
| 3 | React | Understand | Predict what triggers a re-render; explain state vs props vs effects; follow data down, actions up | Phase A flows 3–4 | 🟡 |
| 4 | Next.js | Understand | Tell server code from client code (`"use client"`); explain routing, route handlers and the proxy | Phase A flows 1–2, Phase B | 🟡 (routing); ⬜ (client/server boundary) |
| 5 | Data and SQL/Postgres | Own | Model tables, write migrations, explain why the schema is shaped how it is | Phase A flow 3, Phase B | 🟡 (strong background; migrations ⬜) |
| 6 | Authentication | Own | Trace magic link → callback → cookie → session → proxy check | Phase A flow 1 | 🟡 |
| 7 | Authorisation (RLS) | Own | Write RLS policies and *prove* them with two test users | Phase B | 🟡 explained, never proven |
| 8 | Secrets and input validation | Own | Say which keys are safe in the browser (`NEXT_PUBLIC_`) and which aren't; validate inputs with Zod | Phase A flow 2, Phase B | ⬜ |
| 9 | Git, deploys and environments | Own | Branch → PR → merge; trace `git push` → live app; separate dev/prod; roll back | Phase C | 🟡 (git basics); ⬜ (deploys) |
| 10 | Testing and CI | Understand | Write one test that would catch a real break; explain what CI runs and why | Phase D | ⬜ |
| 11 | Observability | Understand | Find out *why* something broke in production (error tracking, logs) | Phase D | ⬜ |
| 12 | Mobile / PWA | Delegate → Understand | Make the app installable; know when native would be worth it | Phase F | ⬜ |
| 13 | Working with AI | Own | Write a spec; review a diff; debug before asking; spot plausible-but-wrong code | Every session | 🔵 |

*Styling (Tailwind/CSS), config files and boilerplate are **Delegate** throughout.*

---

## 4. Phases

Task-level detail is written **only for the current phase and the next one**. Later phases stay at goal level until we reach them, because detailed tasks for weeks ahead would be wrong by then.

At about 6–8 hrs/week (two 2-hr build sessions plus one 1-hr review session), rough timings are in brackets.

### Phase A — Re-entry: rebuild the map on code I already have (~2–3 weeks)

**Goal:** before building anything new, trace the four existing flows end to end until I can explain WillBook without looking at the code. This rebuilds areas 1–6 on familiar ground.

**Main output:** `docs/HOW_IT_WORKS.md`, a single system diagram (Browser ↔ Next.js server/proxy ↔ Supabase, and Google Books), plus one short section per flow, **written in my own words**. Every later change gets placed on this diagram. (v1 planned this doc but it was never committed to the repo. This time it lives here.)

| Session | Focus | Map areas | Done when |
|---|---|---|---|
| A1 | **Setup and audit.** Get it running locally; check env vars; check `reading_progress` RLS in the Supabase dashboard; cold re-test across the map to set honest statuses; sketch the empty diagram | 1, 8, 13 | App runs; statuses updated; audit findings listed in the parking lot |
| A2 | **Flow 1: Login.** Magic link → `auth/callback` → cookie → `middleware.ts` → `/shelf` | 1, 4, 6 | I narrate it hop by hop with no code open |
| A3 | **Flow 2: Search.** SearchBar → our API route → Google Books → back to the screen. Covers async/await and Promises, and why the API key stays on the server | 1, 2, 4, 8 | I can say where each line runs and why the proxy route exists |
| A4 | **Flow 3: Shelf and status.** Page load → Supabase query → RLS → render; status dropdown → update → error handling | 3, 5, 7 | I predict a re-render correctly and explain what RLS blocks |
| A5 | **Flow 4: Detail page and progress.** Dynamic route → fetches → insert → optimistic prepend | 2, 3, 4 | I trace it cold |
| A✓ | **Checkpoint (no AI):** draw the system diagram from memory; explain all four flows; make one small change myself (e.g. show the date a book was added on its card) | 1–6 | All three done unaided |

### Phase B — Make it safe (~1–2 weeks)
**Goal:** nobody can read or change anyone else's data, no secrets leak, and bad input is rejected.
- Put `reading_progress` into `supabase/migration.sql` so the whole schema lives in the repo.
- Prove RLS on both tables with two test users (A can't read, update or delete B's rows).
- Validate inputs on both API routes with Zod.
- Search the repo, git history and the built bundle for keys.
- Rename `middleware.ts` → `proxy.ts` if Next 16 requires it (check the Next.js docs first).
- **Checkpoint (no AI):** explain, for every table and route, who can do what and what enforces it.

### Phase C — Ship it (~1–2 weeks)
**Goal:** WillBook is live, with separate dev and prod, deploys from Git, and I can roll back.
Vercel deploys from GitHub; a separate dev Supabase project; migrations tracked in the repo. **Checkpoint:** explain `git push` → live app, step by step, and what breaks if a step is skipped; do a rollback.

### Phase D — Keep it running (~1 week)
**Goal:** I find out when it breaks, and a broken change can't sneak in.
One test on the core shelf flow, CI on every push, and error tracking. **Checkpoint:** a deliberately broken change fails CI; a deliberate error shows up in error tracking.

### Phase E — Real users (~2 weeks, overlaps D)
**Goal:** 3–5 people who aren't friends or family use it for real.
A privacy page, account and data deletion, and recruiting users. **Checkpoint:** delete a test account and show its data is gone; collect real feedback.

### Phase F — Mobile (later)
**Goal:** make WillBook installable as a PWA. Decide on native mobile only from real usage signals.

---

## 5. The session loop

1. **Orient (2 min):** Claude reads "Start here" and names the phase, session and map areas.
2. **Spec and plan:** what we're doing, why, and what "done" looks like. I challenge it.
3. **Build or trace in small steps:** I predict before each step runs. No step is bigger than I can explain in the same session.
4. **Try first:** when something breaks, I spend about 10 minutes debugging before asking Claude.
5. **Prove it:** run the session's "done when" check.
6. **Explain back:** I explain what we did; Claude corrects me.
7. **Close (5 min):** update "Start here", the map statuses, and a Build Log entry in `PROJECT.md` if code changed.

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
- **Plans drift from reality.** v1's Phase 2 marked "complete" while its migration step was unchecked, and `reading_progress` really is missing from `migration.sql`. "Start here" gets updated every session for this reason.

---

## 8. Parking lot

*Things noticed along the way that don't block the current phase. Format: what's wrong, why it matters, and when to deal with it.*

- **`reading_progress` isn't in `supabase/migration.sql`.** It was created in the dashboard, so its RLS can't be checked from the repo and the schema can't be rebuilt from the repo. Check in A1; fix in Phase B.
- **`middleware.ts` may be deprecated in Next 16** (possibly renamed to `proxy.ts`). Check in Phase B.
- **6 lint errors left over from earlier work** (3× setState-in-useEffect, 2× `any`, 1× unescaped apostrophe). They don't block the build. Good small "try it myself" exercises later.
