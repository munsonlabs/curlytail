# public

Fetching from the public internet only, so a request can't be turned on this machine or its network.

- `address.ts` tells a public address from a private, local or reserved one (`isPrivateAddress`). `assertPublic`
  refuses a URL whose host looks up to one. `isPublicHost` asks the same and remembers each host's answer, for the
  browser's many requests.
- `ranges.ts` holds the address ranges that aren't public, read from an address's numbers alone, for both.
- `hosts.ts` is the `./hosts` entry, for a Worker as well as Node. `isPrivateHost` tells a private host by how it's
  written, with nothing looked up. `fetchPublicHost` fetches only from a host that isn't private, checking each
  redirect.
- `fetch.ts` fetches a page's text or a file's bytes, checking the address with `assertPublic` before each request and
  following each redirect by hand, so every hop is checked too.

The headless browser (`../browser/`) checks its requests with the same `address.ts`.
