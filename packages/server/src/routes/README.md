# server/src/routes

What each route answers, through the request's Storage. `published.ts`: `GET /published/<name>` for any app (CORS
open), and `PUT /api/published/<name>`, behind the auth, which stores JSON only, under a name of letters, digits and
dashes, folders before it and a hash after a dot if it has one (`sample/widgets/sample.k3x9.json`). A file named by its hash never changes, so it's sent cached for good
(`public, max-age=31536000, immutable`); any other, the index first, `no-cache`, so an app always asks for the newest.
