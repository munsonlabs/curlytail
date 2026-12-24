# ai/src/site

Reading a public website for a model to look at, for `../node/`'s routes. It draws the page in a headless browser, and
gives pictures of it wide and on a phone, an outline of its markup with the styles as drawn, and what its CSS says of
its look. It never fetches a private address (localhost, a home network, a cloud's metadata), not even through a
redirect or the browser's own requests.

| Export (`index.ts`)               | What it is                                                                                 |
| --------------------------------- | ------------------------------------------------------------------------------------------ |
| `readSite(url, signal, onStep)`   | The whole read: where the page ended up, its outline, its CSS summed up, and pictures      |
| `lookAtSite(url, signal, onStep)` | The page in Playwright's Chromium, where it's installed: `{ url, outline, shots }`         |
| `pictureOfMarkup(html, width)`    | A page of its own markup drawn in that browser, its body's first element as a PNG          |
| `pageCss(url, signal)`            | The page and all its CSS, with `fonts`, the font files that CSS brings                     |
| `summariseCss(html, css)`         | Its most used colours, fonts, radii and custom properties, its `theme-color` and dark mode |
| `fontFaces(css, base)`            | The `@font-face`s of some CSS, each `{ family, weight, style, url, ending }`               |
| `firstFamily(stack)`              | The family a `font-family` stack starts with, unquoted                                     |
| `publicBytes(url, signal, most)`  | A public file's bytes, refused over `most` bytes                                           |
| `anyHostBytes(url, signal, most)` | A file's bytes from any address, for one whoever runs it named on this machine             |
| `outlinePage(html)`               | An outline of a page's markup: tags and classes, text cut short                            |
| `assertPublic(url)`               | Throws for an address that isn't http or https on the public internet                      |
| `isPrivateAddress(ip)`            | Whether an IP address is a private, local or reserved one                                  |

- **Never a private address,** not through a redirect or the browser's own requests either. `assertPublic` looks the
  name up first. The checks with no lookup are the sdk's (`@curlytail/sdk/addresses`).
- The browser reaches the internet only through a proxy of its own (`browser/publicProxy.ts`), which looks up and
  checks every request it makes, then sends it to the address it checked.
- **A Worker reads a site too.** `readSite`, `pageCss` and `publicBytes` are Node's reader, which looks each name up
  and has the browser. The API's own AI makes one of `site.ts`'s `siteReader`, `public/fetch.ts`'s `publicFetching` and
  `public/named.ts`'s `assertPublicName`, each imported from its file, as this entry brings the browser.
- **A browser is optional.** Pictures, and a site that turns away a plain request (a 403 to anything not a browser),
  need Playwright's Chromium, the module's optional peer. Without it a site is read from its markup (`drawn` says
  which), and it fails only when the browser is turned away as well.
- `fontFaces` takes the best file each `src` has (woff2 first), and a face cut into alphabets once, as its Latin part.

The folders are grouped by what each part reads: `public/` (addresses and fetching), `browser/`, `css/` and `markup/`,
each with a README. `site.ts` puts them together, and `types.ts` holds what they take and give.
