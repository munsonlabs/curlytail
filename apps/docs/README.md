<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/docs-app.svg" width="176" height="176" alt="Curlytail Docs app">

# apps/docs

</div>

Curlytail's docs site: its pages are Markdown in `content/`, drawn by pegboard's docs parts (`DocsLayout`, `Prose` and the rest)
in a Vue app, and built to a static page of HTML for every address. It's on Cloudflare Pages at
`curlytail-docs.pages.dev`, live from `main` and a preview for each other branch.

It's a workspace like the other apps: it reads pegboard from its source, and its tree is the repo's, in its audit.

| Folder or file      | What it is                                                                                      |
| ------------------- | ----------------------------------------------------------------------------------------------- |
| `content/`          | The pages, as Markdown: the home page, then a folder for the guide and each package, a tab each |
| `markdown/`         | Reading `content/` as the site is built: each page a Vue component, and the site's map          |
| `src/`              | The site as a Vue app: pegboard's docs layout around each page, its home page's parts           |
| `scripts/build.ts`  | The build: the app, then every page drawn as HTML, and the sitemaps, `llms.txt` and raw pages   |
| `scripts/`          | Beside it: the brand marks served, the files beside the pages, and the checks below             |
| `public/landing/`   | The home page's one picture: the sample recipe's photo                                          |
| `public/_redirects` | Sends the addresses the pages had before the tabs to where each page is now                     |
| `index.html`        | Every page's HTML around what's drawn: its head, and the theme set before it's drawn            |
| `vite.config.ts`    | Vue reading Markdown too, the packages from source, one stylesheet, the dev server on 5199      |

## Running it

```bash
npm run dev:docs        # from the repo's root: the site on http://localhost:5199, each page drawn in the browser
npm run build           # in this folder: every page as HTML in dist/, with its files
npm test                # in this folder: reading Markdown, the site's navigation, and the home page's phone and live widget
npm run check:pages     # in this folder, after the build: every link goes to a page and an anchor it has
npm run check:api       # in this folder: each package's API pages against what its entries export
```

The dev server draws each page in the browser. The build draws each in Node too (`src/server.ts`), so its HTML is the
page before any script runs: readable without one, then made live.

## The pages

A page is a Markdown file in `content/`, with its `title`, `description` and `navigation.icon` in its front matter. A
number in front of a name (`01.guide/01.getting-started/01.introduction.md`) orders it and is left out of the address
(`/guide/getting-started/introduction`).

- Each top folder is a tab along the top, and its pages make the tree beside every page in it.
- A folder in a tab is a group of its tree. A page at a tab's top is in the tree on its own.
- Each folder has a `.navigation.yml` with its title and icon.
- The previous and next pages follow the same order, across tabs.

| Tab        | Folder              | Its sections                                                                                 |
| ---------- | ------------------- | -------------------------------------------------------------------------------------------- |
| Guide      | `01.guide`          | Getting started, then the guides, a task each ending with a result the reader can check      |
| Core       | `02.core`           | Getting started, its concepts (a page per idea a person must hold), its entries, its API     |
| SDK        | `03.sdk`            | Getting started, its features, its API                                                       |
| Pegboard   | `04.pegboard`       | Getting started, its look, and its parts by group, each linked to its demo in the playground |
| AI command | `05.ai-command`     | Getting started, its features, its API                                                       |
| Studio     | `06.studio-package` | Getting started, the studio page by page with what each module adds, its features, its API   |

A page names a component on lines of its own, in the `::name` block syntax:

| Written                             | Drawn as                                                                      |
| ----------------------------------- | ----------------------------------------------------------------------------- |
| `::note` … `::`                     | `ProseCallout`: `note`, `tip`, `warning`, `caution` or `danger`, its words in |
| `::callout{icon="…" to="…"}` … `::` | A note with its own icon, the whole of it a link to `to`                      |
| `::steps` … `::`                    | `ProseSteps`: each `###` heading in it numbered                               |
| `:landing-hero`                     | The site's own `src/markdown/LandingHero.vue`, by its name                    |

A heading's anchor is made from its text, lower case and joined by dashes, so links into a page keep working. A block of code is highlighted as the
site's built, and a name after its language (` ```ts [src/kit.ts] `) is the file it heads.

A guide page links into the tabs rather than repeating them, and each package's README links here. A page reads in
short parts, as a README does: tables and short lists, a line or two of prose leading each section.
`npm run checks` (`buildtools/checks/readmes.ts`) fails a paragraph over 480 characters on any page, and a README's
link to a page that isn't in `content/`.

## The API pages

An API page gives each entry a `` ## `@curlytail/…` `` heading, then its exports by kind (`### Components`,
`### Functions`, `### Composables`, `### Classes`, `### Constants`), and its types last:

| A name's place | What it holds                                                                                             |
| -------------- | --------------------------------------------------------------------------------------------------------- |
| An export      | `` #### `name` ``, a line saying what it is, its signature, then `[Source](…)` and the page explaining it |
| A type         | A row of the entry's `### Types` table, its name linked to its source, then what it is                    |

Each signature is written by hand, as TypeScript prints it from the entry's types. The check below holds the names and
where each is declared, not the signatures: one changed in the code is changed here by hand.

`npm run check:api` holds each package's API pages to its entries (`package.json`'s `exports`), read with TypeScript:

- every name an entry exports is in one of those places once, and nothing it doesn't export;
- each links to the file that declares it, a component to its `.vue`;
- a name is under the entry its page's last `` ## `@curlytail/…` `` heading names, else the package's main entry;
- an entry with a half for a page and one for a server (a studio's module) is read as its page half, its `default`.

It reads the repo's packages from source. The folders it reads are `PACKAGES` in `scripts/checkApi.ts`, and an export
added to any entry needs its section or row. Pegboard has no API pages: its
[playground](https://curlytail-pegboard.pages.dev), made from its source, is its reference.

## What the build writes

`npm run build` (`scripts/build.ts`) builds the app, then the same app for Node, and draws every page with it:

| In `dist/`                            | What it is                                                                      |
| ------------------------------------- | ------------------------------------------------------------------------------- |
| `index.html`, `core/api/main.html`, … | Each page as HTML, at its address, with its title, description and links shared |
| `404.html`                            | What Pages answers an address with no page                                      |
| `raw/<page>.md`                       | Each page's Markdown, its links made whole, for an agent to read                |
| `llms.txt`, `llms-full.txt`           | Every page listed, and every page's Markdown in one                             |
| `sitemap.xml`, `sitemap.md`           | Every page's address, and every page by tab                                     |
| `robots.txt`, `_redirects`            | Search engines let in, and the old addresses sent on                            |
| `brand/marks/`                        | The repo's brand marks, the favicon among them                                  |

`DOCS_SITE_URL` is the address those name, the live site's without it.

## Deploying it

It's the `docs` site in [`buildtools/deploy/sites.ts`](../../buildtools/deploy/sites.ts), so it deploys as the other
static sites do:

- `vp run deploy sites docs --branch main` from a shell, for the live site;
- from GitHub once `DEPLOY_SITES` is `true`: `main` live, every other branch a preview, pruned with the branch;
- a `docs/` branch previews only the docs, with no studio or other site beside them.
