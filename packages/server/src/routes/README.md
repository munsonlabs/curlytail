# server/src/routes

What each route answers, through the request's Storage. `published.js`: `GET /published/<name>` for any app (CORS
open), and `PUT /api/published/<name>`, behind the auth, which stores JSON only, under a name of letters, digits and
dashes.
