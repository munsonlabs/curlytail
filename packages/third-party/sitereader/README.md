<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/packages/main/docs/public/brand/marks/labs.svg" width="176" height="176" alt="Munson Labs Sitereader">

# @munsonlabs/sitereader

</div>

Reads a public website for a model to look at. It draws the page in a headless browser, and gives pictures of it wide
and on a phone, an outline of its markup with the styles as drawn, and what its CSS says of its look. It never fetches a
private address (localhost, a home network, a cloud's metadata), not even through a redirect or the browser's own
requests.

```ts
import { readSite, type SiteRead } from '@munsonlabs/sitereader'

const site: SiteRead = await readSite('https://example.com', signal)
// { url, outline, drawn, look: { colours, fonts, radii, customProperties, darkMode, themeColor }, shots: [{ mediaType, data }] }
```

| Export                                 | What it is                                                                                 |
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

`@munsonlabs/sitereader/names` is the part that fetches nothing, so it runs in a page as well as Node. It finds website
addresses in text.

| Export (`/names`)         | Does                                                                                                             |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `siteIn(text)`            | The website a request names, as an address to fetch: a full one, or a bare host with a well-known ending.        |
| `typedSite(text)`         | What someone typed in an address field, as a host (`example.com`), or none until it is one.                      |
| `webAddressProblem(text)` | What's wrong with an http or https address typed in a field, in a sentence, or nothing (nor for an empty field). |
| `siteName(address)`       | A site's host, to name it by: `example.com` for `https://www.example.com/news`.                                  |
| `siteDomain(address)`     | The domain a site's addresses share: `example.com` for `app.example.com`, `example.co.uk` for its `www.`.        |
| `sameSite(a, b)`          | Whether two addresses are one site's: its website and its app's feed, say.                                       |

`@munsonlabs/sitereader/hosts` looks nothing up and needs nothing but `fetch`, so it runs in a Worker as well as Node.
It tells hosts apart by how they're written.

| Export (`/hosts`)                                   | What it is                                                      |
| --------------------------------------------------- | --------------------------------------------------------------- |
| `isPrivateHost(hostname)`                           | Whether a URL's host is this machine, its network, or no site's |
| `fetchPublicHost(url, { signal, headers, refuse })` | An address's answer, never from a private host                  |

**`isPrivateHost`** counts `localhost`, `*.local`, `*.internal` and any private or reserved IP, however its numbers were
written (`2130706433` is `127.0.0.1`).

**`fetchPublicHost`** checks each redirect the same way, and follows three at most. `refuse(url)` gives another reason to
refuse one, and is asked of each hop. A public name that looks up to a private address isn't seen here; that's for the
host's network rules.

Pictures, and a site that turns away a plain request, need Playwright's Chromium (`npx playwright install chromium`).
Without it, a site is read from its markup. It's for Node 20 and up.

## TypeScript

Sitereader is written in TypeScript, and each entry ships its declarations beside it (`dist/index.d.mts`,
`dist/names.d.mts`, `dist/hosts.d.mts`, in its `exports`' `types`), with the types its functions take and give:

```ts
import { pageCss, type CssSummary, type FontFaceFile, type PageWithCss } from '@munsonlabs/sitereader'

const { css, fonts }: PageWithCss = await pageCss('https://example.com')
```

| Type                         | Holds                                                                                             |
| ---------------------------- | ------------------------------------------------------------------------------------------------- |
| `SiteRead`                   | What `readSite` answers: `{ url, outline, drawn, look, shots }`.                                  |
| `SiteSeen`                   | What `lookAtSite` answers: `{ url, outline, shots }`.                                             |
| `Shot`                       | A picture of a page: `{ mediaType: 'image/jpeg', data }`, its bytes in base64.                    |
| `CssSummary`, `Tally`        | What `summariseCss` answers; each of its lists is `[value, times]` pairs, the most used first.    |
| `PageWithCss`, `FetchedText` | What `pageCss` answers: `{ page, css, fonts }`, its `page` a `{ url, text }`.                     |
| `FontFaceFile`, `FontEnding` | A face `fontFaces` reads, `{ family, weight, style, url, ending }`; `ending` is `woff2` to `otf`. |
| `FetchedBytes`               | What `publicBytes` answers: `{ url, bytes }`.                                                     |
| `OnStep`                     | `readSite`'s and `lookAtSite`'s `onStep`, `(step: string) => void`.                               |

In `src/`, everything, types too, is imported by a relative path, since an app may read the source (its `source` export
condition). `src/` is grouped by what each part reads: `public/` (addresses and fetching), `browser/`, `css/` and
`markup/`, each with a README. `site.ts` puts them together. `npm run check` checks the types too.
