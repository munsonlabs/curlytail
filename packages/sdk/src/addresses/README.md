# sdk/src/addresses

The `./addresses` entry: website addresses and hosts, told apart by how they're written. For a user:
[Website addresses](https://curlytail-docs.pages.dev/sdk/features/the-server#website-addresses).

| File            | What it is                                                                                               |
| --------------- | -------------------------------------------------------------------------------------------------------- |
| `names.ts`      | Website addresses in text: the site a request names, what's typed in a field, a site's name              |
| `hosts.ts`      | Whether a host is private or an address plain http to a public one, and fetching only from a public host |
| `ranges.ts`     | The IPv4 and IPv6 ranges that aren't public, read from an address's numbers alone                        |
| `readAtMost.ts` | A response's body read no further than a limit, so an answer with no length can't fill memory            |

## Changing it

- It looks nothing up and needs nothing but `fetch`, so a page, a Worker and Node run it alike.
- `isPrivateHost` reads an IP however its numbers were written (`2130706433` is `127.0.0.1`).
- `fetchPublicHost` checks each redirect the same way, three at most, and asks `refuse(url)` of each hop.
- **A public name that looks up to a private address isn't seen here.** That's for the host's network rules, or the AI
  module's reading of a site, which looks each name up through `fetchCheckingRedirects`'s `check`.
