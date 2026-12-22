# public

Fetching from the public internet only, so a request can't be turned on this machine or its network.

- `address.ts` tells a public address from a private, local or reserved one (`isPrivateAddress`), by the ranges in
  `@curlytail/sdk/addresses`. `assertPublic` refuses a URL whose host looks up to one. `isPublicHost` asks the same and
  remembers each host's answer, for the browser's many requests.
- `fetch.ts` fetches a page's text or a file's bytes through the sdk's `fetchCheckingRedirects`, which follows each
  redirect by hand and asks `assertPublic` of every hop before it's fetched.

The headless browser (`../browser/`) checks its requests with the same `address.ts`.
