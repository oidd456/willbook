# Syntax Notes

A running glossary of JS/TSX/TypeScript patterns encountered while building willbook. Each entry is anchored to a real line from this repo. Grows over time — not written once.

---

## Pattern checklist (added after A2)

The ~15 patterns that cover nearly every line of WillBook. The Phase A goal is to **read** all of them fluently. Writing them comes later.

Status key: ⬜ not met · 🟡 met or explained, not yet read cold · 🟢 read correctly cold (in a warm-up or an unseen trace), with the date.
"Why" marks the patterns that need a short explanation of the idea underneath, not just a trace.

| # | Pattern | Example from WillBook | Traced in | Status |
|---|---|---|---|---|
| 1 | `const` and destructuring | `const { googleBooksId } = await params;` | A3 | 🟡 v1 (Topic 2) |
| 2 | `import` / `export` | `import { supabase } from "@/lib/supabase";` | all | 🟡 v1 (Topic 1) |
| 3 | Arrow functions | `(b: Book) => b.google_books_id` | A3 | 🟡 met in A3 (`(v: any) =>`, `(a, b) =>`); wrote own in A4 (`openShop`, `setCount`), Topic 6 |
| 4 | Functions passed as values (callbacks) · *why* | `setAll(cookiesToSet) { … }`, `.then(({ data }) => …)` | A2, A4 | 🟡 met in A2; A3: a function passed as a prop (`onSearch={handleSearch}`); A4: `fn` vs `fn()`, and functions that return functions (guided), Topic 6. 01-02: traced `onStatusChange` and `onAdd` from `BookCard` up to `page.tsx` |
| 5 | `async` / `await` and Promises · *why* | `const res = await fetch(url.toString());` | A3 | 🟡 roughly (re-test 12-12). A4 (01-02): ordered the lines of an `async` function around an `await` correctly, Topic 7 |
| 6 | `fetch` → `res.ok` → `res.json()` | `app/api/books/search/route.ts` | A3 | 🟡 traced A3: `res` is a Response, `res.ok` = 200–299, `res.json()` parses JSON text |
| 7 | Array methods `.map` / `.filter` / `.sort` | `(data.items ?? []).map((v) => ({ … }))` | A3, A4 | 🟡 traced A3: `.map` (like a list comprehension), `({ … })` returns an object, `.sort` comparator sign. A4 (01-02): `.filter` to drop an item from state needed explaining (review drill) |
| 8 | `?.` / `??` / `\|\|` | `v.volumeInfo.imageLinks?.thumbnail ?? null` | A3 | 🟡 traced A3: `"" \|\| x` gives x, `"" ?? x` gives `""`; `?.` + `??` together. Cold check 12-22: right answer, but started from `""`; a missing property is `undefined`. Re-test in A4 |
| 9 | Template strings | `` `/api/books/search?q=${encodeURIComponent(query)}` `` | A3 | ⬜ |
| 10 | Spread · *why* (new object, not a changed one) | `{ ...b, status }` | A4 | 🟡 traced A4 with an example: copies every field, then sets `status`. Missed cold 12-25, then right on three new examples, including order (the later one wins) |
| 11 | Type annotations and types | `const items: SearchResult[]`, `isbn is string` | all | 🟡 v1 (Topic 3) |
| 12 | JSX `{…}`, `&&` and ternaries | `saved ? "Saved" : adding ? "Adding…" : "Add to Shelf"` (two ternaries chained, a combination to watch) | A4 | 🟡 A4 (01-02): read the chained ternary correctly without hints; `&&` explained, then used correctly |
| 13 | `useState` · *why* (setting state triggers a redraw) | `const [userId, setUserId] = useState<string \| null>(null);` | A4 | 🟡 A4: setting state re-renders; `prev` form when the new state depends on the old. Re-render predicted correctly 12-22. 12-27: built own `setCount`, Topic 6. 01-02: a setter asks for a run, it doesn't do it straight away, Topic 7 |
| 14 | `useEffect` | `useEffect(() => { … }, []);` | A4 | 🟡 A4: runs after the first render, then when a value in its array changes; browser only. Cleanup built from scratch and used in `SearchBar` (12-28). 01-02: every effect runs after the first run, whatever is in its list (missed, then explained), Topic 7 |
| 15 | Props | `<BookCard … shelfId={book.id} />` in `MyShelf.tsx` | A4 | 🟡 met in A3 (`onSearch`). 01-02: the same prop name can hold a different function in each component (`onStatusChange`) |

---

## Operator quick-reference (visually similar, unrelated meanings)

| Symbol | Name | Meaning | Example |
|---|---|---|---|
| `?.` | Optional chaining | Access a property only if the thing isn't null/undefined | `v.volumeInfo.imageLinks?.thumbnail` |
| `??` | Nullish coalescing | Use the right side if the left is null or undefined | `pageCount ?? null` |
| `?:` | Ternary | If/else in one expression | `saved ? "Saved" : "Add to Shelf"` |
| `?` on a property | Optional property | This field doesn't have to be provided | `onAdd?: () => void` |
| `?` on a parameter | Optional parameter | This argument doesn't have to be passed | `function foo(x?: string)` |
| `\|\|` | Logical OR | Use the right side if the left is *falsy* (`""`, `0`, `null`, `undefined`, `false`) | `"" \|\| "Unknown author"` → `"Unknown author"` |
| `!` | Non-null assertion | "Trust me, this isn't null" (TypeScript only) | `process.env.NEXT_PUBLIC_SUPABASE_URL!` |

---

## Topic 1 — The module system

**Covered:** 2026-06-22

Every file is a module. Everything inside a file is private by default. You explicitly share things with `export` and explicitly consume them with `import`.

### Named export
```ts
// lib/types.ts
export interface Book { ... }
export const STATUS_LABELS = { ... }
```
A file can have many named exports. The names are fixed — importers must use the same name.

### Default export
```ts
// app/shelf/page.tsx
export default function BookShelfPage() { ... }
```
A file can have only one default export. The importer can name it anything.

### Named import
```ts
import { Book, ReadingStatus } from "@/lib/types";
```
Curly braces = named import. Names must match what was exported.

### Default import
```ts
import BookShelfPage from "@/app/shelf/page";
```
No curly braces = default import. Name is yours to choose.

### `import type`
```ts
import type { NextRequest } from "next/server";
```
TypeScript-only import — stripped out before the code runs. Used for types that don't exist at runtime.

### The three path forms

| Form | Example | Points to |
|---|---|---|
| `./` or `../` | `"./BookCard"` | A file you wrote, relative to this file |
| `@/` | `"@/lib/types"` | A file you wrote, from the project root |
| No prefix | `"next/server"`, `"react"` | An external package in `node_modules` |

### Scoped packages
```ts
import { createServerClient } from "@supabase/ssr";
```
The `@supabase/` prefix is an npm organisation name — part of the package name, not a path shortcut. Unrelated to the `@/` project-root shortcut.

---

## Topic 2 — Destructuring

**Covered:** 2026-06-29

Destructuring is shorthand for pulling a value out of an object. It doesn't add new behaviour — it just saves you writing `thing.key` repeatedly.

### Basic object destructuring
```ts
const person = { name: "Osh", age: 30 };

// without destructuring
const name = person.name;

// with destructuring — identical result
const { name } = person;
```

### Destructuring in a function parameter
Instead of receiving the whole object and dotting into it:
```ts
function greet(person) {
  console.log(person.name);
}
```
You can destructure directly in the parameter:
```ts
function greet({ name }) {
  console.log(name);
}
```
Both are called the same way: `greet({ name: "Osh" })`. The second just skips the intermediate step.

### Nested destructuring
```ts
const context = { params: { googleBooksId: "OL1234" } };

// verbose
const googleBooksId = context.params.googleBooksId;

// two-step destructure
const { params } = context;
const { googleBooksId } = params;

// collapsed — note: params does NOT become a variable here
const { params: { googleBooksId } } = context;
```

### Destructuring + TypeScript type side by side
The destructuring and the type annotation sit next to each other in the parameter — they look like one thing but are two:
```ts
function GET(_req: NextRequest, { params }: { params: { googleBooksId: string } })
//                              ^^^^^^^^   ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
//                              destructuring    TypeScript type for that parameter
```

---

## Topic 3 — How functions know what they're receiving (TypeScript's role)

**Covered:** 2026-06-29

A function doesn't verify what gets passed in — **you tell it what to expect via a type, and TypeScript enforces that at write-time.**

### Without TypeScript
JavaScript will accept anything, silently:
```ts
function greet({ name }) {
  console.log(name);
}
greet({ age: 30 });   // no error thrown — name is just undefined
```

### With TypeScript
The type annotation is the contract. TypeScript checks every caller before the code runs:
```ts
function greet({ name }: { name: string }) {
  console.log(name);
}
greet({ age: 30 });   // ❌ TypeScript error caught at write-time
greet({ name: "Osh" }); // ✅
```

**Mental model:** the function signature is a job description. The caller's responsibility is to pass the right thing. TypeScript is the hiring manager who checks before anyone gets through the door.

---

## Topic 4 — `NextRequest` and `NextResponse`

**Covered:** 2026-06-29

Next.js-specific objects for working with HTTP inside route handlers. Imported from `"next/server"` (server-only — never runs in the browser).

```ts
import { NextRequest, NextResponse } from "next/server";
```

### `NextRequest` — the incoming request
Everything the browser sent to your server:
```ts
req.nextUrl.searchParams.get("q")  // read a query string: /api/search?q=dune
req.method                          // "GET", "POST", etc.
await req.json()                    // parse a JSON body (POST requests)
```

### `NextResponse` — the outgoing response
What your server sends back:
```ts
NextResponse.json({ error: "Not found" }, { status: 404 })  // JSON body + status code
NextResponse.json(items)                                      // JSON body + default 200
```

**Mental model:** `NextRequest` = the parcel arriving. `NextResponse` = the reply you send back.

---

## Topic 5 — Dynamic route segments and the `params` argument

**Covered:** 2026-06-29

### Folder = URL (recap)
Next.js maps folder paths to URLs. Square brackets mark a variable segment:

| Folder | URL it matches |
|---|---|
| `app/api/books/search/` | `/api/books/search` (fixed) |
| `app/api/books/[googleBooksId]/` | `/api/books/anything` (variable) |

The name inside the brackets is yours to choose — it becomes the key name in `params`.

### How `params` gets to your route handler
When a request hits `/api/books/OL1234`, Next.js calls your handler and passes the dynamic segment as `params`. In **Next.js 15+**, `params` is a **Promise** — you have to `await` it before reading from it:
```ts
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ googleBooksId: string }> }
) {
  const { googleBooksId } = await params;  // "OL1234"
}
```
The `Promise<{ googleBooksId: string }>` type just means "this object will arrive asynchronously." `await params` unwraps it — same idea as `await`-ing a Supabase call or a `fetch()`.

> **Breaking change note:** older Next.js (≤14) passed `params` as a plain object, so you'd read it without `await`. If you see code that does `const { googleBooksId } = params` without an `await`, it was written for Next.js 14 or earlier and will fail a TypeScript check in Next.js 15+.

### `params` in page components vs. route handlers
The same `Promise<params>` rule applies to **page components**, but the pattern differs depending on whether the component is a server or client component:

**Server component** — `params` is a prop, you `await` it directly:
```ts
export default async function BookDetailPage(
  { params }: { params: Promise<{ bookId: string }> }
) {
  const { bookId } = await params;
}
```

**Client component** — use the `useParams()` hook from `next/navigation` instead. It handles the async internals for you and returns the values synchronously:
```ts
import { useParams } from "next/navigation";

export default function BookDetailPage() {
  const params = useParams();
  const bookId = params.bookId as string;
}
```
`useParams()` is a React hook (same rules as `useState` — called at the top of the component, not inside conditions or loops).

### The `_` prefix convention
When a function argument is required by the signature but unused in the body, prefix with `_`. It signals "I know this is here, I'm deliberately not using it" — and suppresses TypeScript's unused-variable warning.
```ts
_req   // "I have to accept this, but I don't need it"
```

### `export` in route handlers — discovery, not sharing
`export` here isn't for other files in your project to import. Next.js scans route files and looks for exported functions named `GET`, `POST`, etc. to know which handler to call. Nobody in your codebase will ever `import { GET }` from a route file — Next.js is the sole consumer.

---

## Topic 6 — Functions as values, and how state works (A4)

### `fn` vs `fn()`
```ts
const sayHi = () => { console.log("hi") };

sayHi      // the function itself: nothing runs
sayHi()    // run it now
```
Leave the brackets off when something else should run it later, as with `setTimeout`, `useEffect` and `onClick`:
```ts
setTimeout(closeShop, 2000);    // right: setTimeout runs it in 2 seconds
setTimeout(closeShop(), 2000);  // wrong: runs now, and setTimeout receives undefined
```

### A function can return a function
```ts
const openShop = () => {
  console.log("open");
  return () => { console.log("closed") };
};

const open = openShop();  // prints "open"; `open` now holds the second function
open();                   // prints "closed"
```
`open` holds what `openShop` **gave back**, not `openShop` itself. When you see a name followed by brackets, ask: "what does this name hold right now?"

### State, without React
```ts
let count = 0;
const Counter = () => { return "<h1>Count: " + count + "</h1>" };

const setCount = (newValue) => {
  count = newValue;                        // store it
  document.body.innerHTML = Counter();     // run the component, update the page
};
```
- Changing a variable doesn't change the page. The component has to run again, and the result has to be put on the page.
- A variable **inside** a component starts fresh on every call, so it can't remember anything. `useState` keeps the value outside, in React.
- The starting value in `useState("")` is only used the first time.
- `innerHTML` is for this experiment only. React does this job in the app.

---

## JavaScript differs from Python: what counts as true in an `if`

| Value | Python | JavaScript |
|---|---|---|
| `[]` (empty list) | false | **true** |
| `{}` (empty dict / object) | false | **true** |
| `None` / `null` | false | false |
| `0`, `""` | false | false |

So `if (data)` in `loadShelf` means "not `null`", not "has rows". To check for rows, use `data.length > 0`. Also, `{ }` decides what's inside an `if`, not indentation.

---

## Topic 7 — When React runs a component (A4)

### A setter asks for a run; it doesn't interrupt
```ts
setSearching(true);          // leaves React a message: new value, please run
const res = await fetch(…);  // sends the request, then pauses: React gets its turn here
```
JavaScript on the page runs one thing at a time. React gets its turn when the running code reaches `await` or finishes. Several setters before that turn lead to one run with all the new values. (The `setCount` in Topic 6 ran the component immediately; real React waits.)

### Which components run again
The component that owns the state, plus the ones below it whose tags are reached in this run's `return`. Not the ones above or beside it. With `condition && <X />`, a false condition means `X` doesn't run, and is removed if it was on the page.

### `useCallback` makes a function, `useEffect` runs one
```ts
const loadShelf = useCallback(async () => { … }, [userId]);  // new function only when userId changes; runs nothing

useEffect(() => {
  loadShelf();                                               // this runs it
}, [loadShelf]);                                             // after the first run, then whenever loadShelf changed
```
Running a component again doesn't fetch data again. Data is only fetched if something calls the function that fetches it.
