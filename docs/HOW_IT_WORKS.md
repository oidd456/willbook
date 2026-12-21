# How WillBook works

## System map

### Where code runs

**Browser** (files with "use client"):
- app/shelf/[bookId]/page.tsx
- app/shelf/page.tsx
- app/login/page.tsx
- components/Discover.tsx
- components/SearchBar.tsx
- components/BookCard.tsx
- components/SearchResults.tsx
- components/MyShelf.tsx
- components/Toast.tsx

**Next.js server** (route.ts files and middleware.ts):
- middleware.ts 
- app/layout.tsx
- app/page.tsx
- app/api/nyt/route.ts
- app/auth/callback/route.ts
- app/api/books/[googleBooksId]/route.ts
- app/api/books/search/route.ts

**Supabase** (not our code, a service we call):
- Auth: Supabase receives a code from us and then returns a session which is used to authenticate the user that's signing in. 
- Postgres tables: books, reading_progress 

**Google Books/NYT** (not our code):
- For normal book detail search -> We provide a BooksID -> We add the API key -> And call the API to provide a result with this bookID -> If it fails, we return 502 error -> If not, we restructure JSON contents to extract the description.
- Browser sends ?q= → server rejects empty queries (400) → server adds the API key → server calls Google Books and waits → if it fails, 502 → server parses the JSON → server reshapes each result into a SearchResult → server sorts by ratings → server sends the list to the browser.
### Who talks to whom

| From | To | What's sent | Which file does it |
|---|---|---|---|
|Server| NYT API | Request with list of books in var list | app/api/nyt/route.ts:10 |
| Server | GoogleBooks API | Request with a search query terms in param q, with max resutls of 12 | app/api/books/search/route.ts:16 |
| Server | GoogleBooks API | Request details of a specific book via googleBooksID | app/api/books/[googleBooksId]/route.ts:13 |
| Browser | Next.JS server | Request the details of a book with a specific googleBooksID routed to api/books | app/shelf/[bookId]/page.tsx:66 |
| Browser | NextJS Server | Search the details of a certain query/search term | app/shelf/page.tsx:78 |
| Browser | NextJS Server | Search the details of a certain title and book author | app/shelf/page.tsx:108 |
| Broswer | NextJS Server | Fetch a selection of books based on a certain list term | components/Discover.tsx:49 |
| Browser | NextJS Server | Search the details of a specific book based on a specific value | components/SearchBar.tsx:39 |
| Server | Supabase | Authentication, given a code provide a session | app/auth/callback/route.ts:30 |
| browser | Supabase |  Authentication, check which user is logged in so update can occur | app/shelf/[bookId]/page.tsx:90 |
| browser | Supabase |  Authenticate the user and whether they are logged in and if so set their user id | app/shelf/page.tsx:33 |
| browser | Supabase |  Postgress, insert records about a specific book into books table | app/shelf/page.tsx:89 |
| browser | Supabase | Postgress, insert records into books table | app/shelf/page.tsx:112 |
| browser | Supabase | Postgress, update status record of a specific book in books table | app/shelf/page.tsx:129 |
| browser | Supabase |  Sign the user out and end session | app/shelf/page.tsx:138 |
| browser | Supabase |  Authenticate the user by signing with OTP function and redirect | app/login/page.tsx:17 |
| Server | Supabase |  Authenticate whether the user is logged in, if not redirect to login | middleware.ts:27 |
| Browser | Supabase | Postgres, select rows that below to a specific userID from books | app/shelf/page.tsx:41 |
| Browser | Supabase | Postgres, select rows that below to a specific userID from reading progress table orders by logged at date | app/shelf/page.tsx:58 |
| Browser | Supabase | Postgres, select a book based on a specific id from books table | app/shelf/[bookId]/page.tsx:54 |
| Browser | Supabase | Postrgeess select progress record based on a specific book id from reading_progress table | app/shelf/[bookId]/page.tsx:73 |
| Browser | Supabase | Postrgeess instert a progress record into reading_progress table | app/shelf/[bookId]/page.tsx:94 |
| Browser | Server | GET /shelf + session cookies | middleware.ts |


## Flow 1 : Login 

This flow allows the user to login and see their shelf.

### Part A : Asking for a link 
1. Browser -> Supabase Auth (app/login/page.tsx, signInWithOtp)
    - Send : The user's email address, and directions to redirect the user to callback. 
    - Gets back : error, if empty it's a success 
    - Enables sign in without a password
2. Supabase Auth -> My email (app/login/page.tsx, Supabase code) 
    - Supabase will send an email with the magic link which will have a token attached to it 

### Part B : Clicking the link 
1. Browser -> Supabase Auth (/auth/v1/verify?token=..) 
    - Sent : We sent a token that needed to be verified
    - What gets sent back : a 303 redirect to /auth/callback, with the code in the URL
    - Why? The token verifies a valid magic link, prevents using expired links.  
2. Browser -> Server (auth/callback)
    - Sent : The successful code 
    - What gets sent back : See hop 4
    - Why? The code needs to get verified to an actual session that can be used for future verification of the user.
3. Server -> Supabase auth (/auth/callback.ts , exchangeCodefor session)
    - Sent : The users code 
    - What gets sent back : Error variable, if it's empty it means a successful user was found and session cookies are attached. 
    - Why? This enables a user who successfully clicked the magic link and has an account to continue to log-in 
4. Server -> Browser (route.ts, the response to hop 2)
    - Sent : a 307 redirect to /shelf + set-cookie headers (added by setAll)
    - Why? The browser stores the session as a cookie, so I'm now logged in. 
5. Browser -> Server (/shelf)
    - Sent : The users session cookie 
    - Get back : The HTML to render the shelf 
    - Why? So the logged in user can see the shelf on the browser
6. Server -> Supabase auth (/middleware.ts supabase.auth.getUser())
    - Sent : The access token from my cookie
    - Get back : User variable, if filled = logged in and then the request is let through  
    - Why? To verify the user has a valid log-in session
7. Browser -> Supabase Auth (/shelf/page.tsx)
    - Sent : The access token from my cookie
    - Get back : User variable, if successful error is empty and the user_id will be extracted for data extraction
    - Why? To verify the user is logged in and get their supabase userID in order to extract data to build shelf. 
8. Browser -> Supabase (/shelf/page.tsx, .from())
    - Sent : The access token from my cookie and the user_id 
    - Get back : Structured data of the books that belong to this user 
    - Why? So the necessary data is available to build the shelf 
9. Browser -> Supabase (/shelf/page.tsx, .from())
    - Sent : The access token from my cookie and the user_id and logged at order preference (asc)
    - Get back : Structured data of the progress rows that belong to this user 
    - Why? So the necessary progress data is available to add to the shelf display. 
    
### Hidden hops
- Server -> Supabase auth will be hidden (hops 3 and 6) because these are run from the server and won't be visible to the browser
    - set-cookie added via setAll and the Authoriation header are added and run by the Supabase client.

### What protects this flow
- What stops someone else logging in as me? SigninwithOTP will send a magic link to your email so they must have access to that to click the sign-in link. When a link is sent, Supabase saves a secret as a cookie in your browser which acts as a code verifier. When the link is opened, supabase will hand back a code. In order to exchange a code for session, you need botht he code and the secret cookie. So even if someone used your magic link on another browser, they won't have the code verifier to get a session cookie. 
- What stops a logged-out person seeing /shelf? middleware TS will check for this and if there is no user that's logged in from auth.getUser then they'll be redirected to login if they ever try to access shelf. However middleware only protects the page, and not the data.
- What stops a logged-in person reading my books? RLS will not allow any data extraction from Supabase that isn't attached to your user. RLS will look at the token and not just the userID, so in order to access data via RLS you need to have gone through the right log-in proces to be issued a token. 


## Flw 2 : Search 
### Path 1 : Typing 
1. [Browser] User types a letter into the search box which we'll call this the value, the browser checks whether the value has 2+ characters, and if not, it stops there. Else the cache is  checked - if value already exists then suggestions generated for the original value are served and stopped. If not, wait for 150ms, then proceed to 2
2. REQUEST : Browser -> Server 
- Sent : Request URL with the q paramater as the value the user input
- Received : An array of objects that are in JSON format if successful (generated by step 2a)
2a. REQUEST : Server -> GoogleBooks API 
- Sent : Request URL with q parameter being the value the user input, maxResults paramater of 12 and the key parameter with the APIKey
- Received : Response object which will include status and body which if successful includes books that were returned for the query. 
2b. [SERVER]
-Take the respons object, parse it as JSON, identify the books, structure it to six fields → sort by ratings → send the array back as the reply to step 2
3. [Browser] The cache is now updated with the new value as a key and it's sugesstion. Then the resulsts are set as sugggestions and set Open to be true which will then generate it for the user to see.

## Path 2 : Presing enter or clicking 
1. [Browser] 
- User presed submit, and handleSubmit is fired and it will pass receive e the form event including value of what was being searched
- User clicked on a book, then the title of the book will be set as a value and passed to onSearch directly.
2. [Browser]
- If the value is not empty then trim and call the call onSearch (= handleSearch from page.tsx, passed as a prop) function and sets setOpen to false which closes the drop down.
3. REQUEST : Browser -> Server
- Sent : Request URL with the q parameter being the query which in this case would be the query term that was being searched
- Received : An array with JSON formatted objects that will depend on the successful run of 3a.
3a. REQUEST : Server -> GoogleBooksAPI
- Sent : Request URL with q being the query, maxResults of 12 and the API key
- Received : Response object which will include status and body which if successful includes books that were returned for the query.  
4. [SERVER]
- Take the response object,object, parse it as JSON, identify the books, structure it to six fields → sort by ratings → send the array back as the reply to step 3
5. [BROWSER]
- Parse the array as a JSON, structure as search results which will then show the user the results as a grid 

### Differences from path 1 
- There isn't a cache that will need to be checked as it's not intended to have multiple requests one after the other, it's either a submit event or click event. 
- There aren't checks like path 1 on value length or wait time 
- results grid instead of drop down
- all 12 instead of 6 
- closes dropdown

### What protects this flow
Why does the browser call our /api/books/search route instead of calling Google directly? 
- Because it would risk exposing our API key publicly which means a user can then use our API key to make their own requests.
Who can call /api/books/search?
- Anyone can acll /api/books/search.
What does the route trust about its input?
- In line 6, query? means that it has to trust it's not empty/undefined. Trusts the rest of the input parameters, including any length, any characters, and how often it's called.