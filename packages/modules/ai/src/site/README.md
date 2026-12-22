# ai/src/site

Reading a public website for a model to look at, for `../node/`'s routes. It draws the page in a headless browser, and
gives pictures of it wide and on a phone, an outline of its markup with the styles as drawn, and what its CSS says of
its look. It never fetches a private address (localhost, a home network, a cloud's metadata), not even through a
redirect or the browser's own requests.

| Export (`index.ts`)                    | What it is                                                                                 |
| -------------------------------------- | ------------------------------------------------------------------------------------------ |
| `readSite(url, signal, onStep)`        | The whole read: where the page ended up, its outline, its CSS summed up, and pictures      |
| `lookAtSite(url, signal, onStep)`      | The page in Playwright's Chromium, where it's installed: `{ url, outline, shots }`         |
| `pageCss(url, signal)`                 | The page and all its CSS, with `fonts`, the font files that CSS brings                     |
| `summariseCss(html, css)`              | Its most used colours, fonts, radii and custom properties, its `theme-color` and dark mode |
| `fontFaces(css, base)`                 | The `@font-face`s of some CSS, each `{ family, weight, style, url, ending }`               |
| `firstFamily(stack)`                   | The family a `font-family` stack starts with, unquoted                                     |
| `publicBytes(url, signal, most)`       | A public file's bytes, refused over `most` bytes                                           |
| `outlinePage(html)`                    | An outline of a page's markup: tags and classes, text cut short                            |
| `assertPublic(url)`, `isPublicHost(h)` | Throws for, or tells apart, an address that isn't on the public internet                   |
| `isPrivateAddress(ip)`                 | Whether an IP address is a private, local or reserved one                                  |

**`readSite`** draws the outline in a browser, or reads the markup alone when there's no browser; `drawn` says which.
There are no pictures without a browser. A site that turns away a plain request (a 403 to anything that isn't a
browser) is read as the browser loads it, its CSS too. It fails only when the browser is turned away as well.
`onStep(sentence)` hears each step as it starts.

**`lookAtSite`** answers nothing when there's no browser, or when the site answers the browser with an error (its
"access restricted" page).

**`pageCss`** reads the page's `<style>`s and the first few stylesheets it links. It fetches them, or, when a site turns
a plain request away, takes them as Playwright's Chromium loads them, where it's installed.

**`summariseCss`** gives each colour, font, radius and custom property with how often it's used, and says whether the
CSS has a dark mode.

**`fontFaces`** takes the best file each `src` has (woff2 first). A face cut into alphabets (`unicode-range`) is there
once, as its Latin part.

**`publicBytes`** checks each redirect as a page's are. **`outlinePage`** leaves out scripts, styles, navigation and
attributes. **`assertPublic`** and **`isPublicHost`** look the name up first.

Pictures, and a site that turns away a plain request, need Playwright's Chromium (`npx playwright install chromium`),
the module's optional peer. Without it, a site is read from its markup.

The folders are grouped by what each part reads: `public/` (addresses and fetching), `browser/`, `css/` and `markup/`,
each with a README. `site.ts` puts them together, and `types.ts` holds what they take and give (`SiteRead`, `Shot`,
`CssSummary`, `FontFaceFile`, `PageWithCss`, `OnStep`…). An address's ranges, and the checks a page or a Worker makes
without looking a name up, are the sdk's (`@curlytail/sdk/addresses`).
