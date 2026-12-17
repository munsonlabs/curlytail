<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/packages/main/docs/public/brand/marks/labs.svg" width="176" height="176" alt="Munson Labs Sitereader">

# @munsonlabs/sitereader

</div>

Reads a public website for a model to look at: its page drawn in a headless browser, pictures of it wide and on a
phone, an outline of its markup with the styles as drawn, and what its CSS says of its look. It never fetches a private
address (localhost, a home network, a cloud's metadata), redirects and the browser's own requests included.

```ts
import { readSite, type SiteRead } from '@munsonlabs/sitereader'

const site: SiteRead = await readSite('https://example.com', signal)
// { url, outline, drawn, look: { colours, fonts, radii, customProperties, darkMode, themeColor }, shots: [{ mediaType, data }] }
```

| Export                                 | Does                                                                                                                                                                                                                                                                                                                                                                                                                   |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `readSite(url, signal, onStep)`        | The whole read: where the page ended up, its outline (drawn, or its markup alone with no browser: `drawn` says which), its CSS summed up, and pictures (none without a browser). A site that turns away a plain request (a 403 to anything that isn't a browser) is read as the browser loads it, its CSS too; it fails only when the browser is turned away as well. `onStep(sentence)` hears each step as it starts. |
| `lookAtSite(url, signal, onStep)`      | The page in Playwright's Chromium, where it's installed: `{ url, outline, shots }`, or nothing, as for a page the site answers the browser with an error (its "access restricted" page).                                                                                                                                                                                                                               |
| `pageCss(url, signal)`                 | The page and all its CSS: its `<style>`s and the first few stylesheets it links, and `fonts`, the font files that CSS brings. Fetched, or, when a site turns a plain request away, as Playwright's Chromium loads it, where it's installed.                                                                                                                                                                            |
| `summariseCss(html, css)`              | Its most used colours, fonts, radii and custom properties, each with how often, its `theme-color` and whether it has a dark mode.                                                                                                                                                                                                                                                                                      |
| `fontFaces(css, base)`                 | The `@font-face`s of some CSS, each `{ family, weight, style, url, ending }` with the best file its `src` has (woff2 first), one cut into alphabets once, as its Latin part.                                                                                                                                                                                                                                           |
| `firstFamily(stack)`                   | The family a `font-family` stack starts with, unquoted.                                                                                                                                                                                                                                                                                                                                                                |
| `publicBytes(url, signal, most)`       | A public file's bytes, redirects checked as a page's are; refused over `most` bytes.                                                                                                                                                                                                                                                                                                                                   |
| `outlinePage(html)`                    | An outline of a page's markup: tags and classes, text cut short, no scripts, styles, navigation or attributes.                                                                                                                                                                                                                                                                                                         |
| `assertPublic(url)`, `isPublicHost(h)` | Throws for, or tells apart, an address that isn't on the public internet, its name looked up first.                                                                                                                                                                                                                                                                                                                    |
| `isPrivateAddress(ip)`                 | Whether an IP address is a private, local or reserved one.                                                                                                                                                                                                                                                                                                                                                             |

`@munsonlabs/sitereader/names` is the part that fetches nothing, for a page as well as Node: website addresses in text.

| Export (`/names`)         | Does                                                                                                             |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `siteIn(text)`            | The website a request names, as an address to fetch: a full one, or a bare host with a well-known ending.        |
| `typedSite(text)`         | What someone typed in an address field, as a host (`example.com`), or none until it is one.                      |
| `webAddressProblem(text)` | What's wrong with an http or https address typed in a field, in a sentence, or nothing (nor for an empty field). |
| `siteName(address)`       | A site's host, to name it by: `example.com` for `https://www.example.com/news`.                                  |
| `siteDomain(address)`     | The domain a site's addresses share: `example.com` for `app.example.com`, `example.co.uk` for its `www.`.        |
| `sameSite(a, b)`          | Whether two addresses are one site's: its website and its app's feed, say.                                       |

`@munsonlabs/sitereader/hosts` looks nothing up and needs nothing but `fetch`, so it runs in a Worker as well as Node:
hosts told apart by how they're written.

| Export (`/hosts`)                                   | Does                                                                                                                                                                                                                                                                           |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `isPrivateHost(hostname)`                           | Whether a URL's host is this machine, its network, or no site's (`localhost`, `*.local`, `*.internal`, a private or reserved IP), however its numbers were written (`2130706433` is `127.0.0.1`).                                                                              |
| `fetchPublicHost(url, { signal, headers, refuse })` | An address's answer, never from a private host, each redirect checked the same and three followed at most; `refuse(url)` gives another reason to refuse one, asked of each hop. A public name that looks up to a private address isn't seen: that's the host's network rules'. |

Pictures, and a site that turns away a plain request, need Playwright's Chromium (`npx playwright install chromium`); without
it a site is read from its markup. For Node 20 and up.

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
`markup/`, each with a README; `site.ts` puts them together. `npm run check` checks the types too.
