# public

Fetching from the public internet only, so a request can't be turned on this machine or its network.

- `address.ts` tells a public address from a private, local or reserved one (`isPrivateAddress`), by the ranges in
  `@curlytail/sdk/addresses`. `publicAddresses` answers what a name looks up to, refusing it when any address is
  one, and `assertPublic` refuses a URL whose host does. Nothing is remembered: each request is looked up again.
- `fetch.ts` fetches a page's text or a file's bytes through the sdk's `fetchCheckingRedirects`, which follows each
  redirect by hand and asks `assertPublic` of every hop before it's fetched.

The headless browser's proxy (`../browser/publicProxy.ts`) checks its requests with the same `address.ts`.
