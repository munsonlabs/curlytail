# public

Fetching from the public internet only, so a request can't be turned on this machine or its network.

- `address.ts` tells a public address from a private, local or reserved one (`isPrivateAddress`), and refuses a URL
  whose host is looked up to one (`assertPublic`, or `isPublicHost`, remembered, for the browser's many requests).
- `ranges.ts` holds the address ranges that aren't public, read from an address's numbers alone, for both.
- `hosts.ts` tells a private host by how it's written, with nothing looked up (`isPrivateHost`), and fetches only from
  one that isn't, each redirect checked (`fetchPublicHost`): the `./hosts` entry, for a Worker as well as Node.
- `fetch.ts` fetches a page's text or a file's bytes, checking the address with `assertPublic` before each request and
  following each redirect by hand, so every hop is checked too.

The headless browser (`../browser/`) checks its requests with the same `address.ts`.
