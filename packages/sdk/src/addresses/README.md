# sdk/src/addresses

The `./addresses` entry: website addresses and hosts, told apart by how they're written. It looks nothing up and
needs nothing but `fetch`, so a page, a Worker and Node run it alike.

| File        | What it is                                                                                  |
| ----------- | ------------------------------------------------------------------------------------------- |
| `names.ts`  | Website addresses in text: the site a request names, what's typed in a field, a site's name |
| `hosts.ts`  | Whether a host is private, and fetching an address only from a public one                   |
| `ranges.ts` | The IPv4 and IPv6 ranges that aren't public, read from an address's numbers alone           |

| Export                                                    | What it is                                                                                          |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `siteIn(text)`                                            | The website a request names, as an address to fetch: a full one, or a bare host with a known ending |
| `typedSite(text)`                                         | What someone typed in an address field, as a host (`example.com`), or none until it is one          |
| `webAddressProblem(text)`                                 | What's wrong with an http or https address typed in a field, in a sentence, or nothing              |
| `siteName(address)`                                       | A site's host, to name it by: `example.com` for `https://www.example.com/news`                      |
| `siteDomain(address)`                                     | The domain a site's addresses share: `example.com` for `app.example.com`                            |
| `sameSite(a, b)`                                          | Whether two addresses are one site's: its website and its app's feed, say                           |
| `isPrivateHost(hostname)`                                 | Whether a URL's host is this machine, its network, or no site's                                     |
| `fetchPublicHost(url, { signal, headers, refuse })`       | An address's answer, never from a private host                                                      |
| `fetchCheckingRedirects(url, check, { signal, headers })` | An address's answer and where it came from, `check` asked of each redirect                          |
| `isPrivateV4(ip)`, `isPrivateV6(ip)`                      | Whether an IP address is in a private, local or reserved range                                      |

- **`webAddressProblem`** says nothing of an empty field.
- **`isPrivateHost`** counts `localhost`, `*.local`, `*.internal` and any private or reserved IP, however its numbers
  were written (`2130706433` is `127.0.0.1`).
- **`fetchPublicHost`** checks each redirect the same way, and follows three at most. `refuse(url)` gives another
  reason to refuse one, and is asked of each hop. A public name that looks up to a private address isn't seen here;
  that's for the host's network rules, or for the AI module's reading of a site, which looks each name up.
- **`fetchCheckingRedirects`** is the loop `fetchPublicHost` follows redirects with: each hop's address is given to
  `check`, which throws to refuse it, before it's fetched. The AI module's reading of a site follows them with it too,
  its `check` looking each name up.
