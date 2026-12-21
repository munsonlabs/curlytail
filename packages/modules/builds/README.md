<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/builds.svg" width="176" height="176" alt="Curlytail Builds">

# @curlytail/builds

</div>

Each library's app, read where it's installed: `app.json`, the one file a studio reads an app by, `defineApp`, its
studio entry checked, the server's part, where each library's app is installed, and the studio's, loading it from
there.

An app's install is a folder its site serves, with `app.json` at its top: anything may write it, and this is all a
studio reads. The studio loads `<address>/app.json`, then the studio entry it names, with the studio's own Vue and
Curlytail (`@curlytail/core/shared`). So the app and the studio deploy apart, and the studio edits an app's widgets
with the kit the app has now, and one studio has libraries for any number of apps. The stories feed installs with its
plugin (`./vite`).

## Using it

A studio has it when it's in both its lists of modules, the pages' and the server's:

```ts
// The pages' (apps/studio/src/modules.ts)
import { buildsStudio } from '@curlytail/builds/studio'
export const studioModules = [buildsStudio({ followInstalls: import.meta.env.DEV })]

// The API's (apps/api/src/modules.ts)
import builds from '@curlytail/builds/server'
export const serverModules = [builds]
```

## Entries

| Entry       | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.`         | Reading an install: `readAppJson(json, address)`, `app.json` as this Curlytail reads it or why not in a sentence, `APP_JSON_FORMAT`, and `previewPage(preview, { address, library, studio, feed })`                                                                                                                                                                                                                                                                                                                                                                       |
| `./app`     | `defineApp(app)`: an app's studio entry, its default export, checked, throwing a sentence for what's wrong. It imports nothing, so a studio entry carries a few lines of it                                                                                                                                                                                                                                                                                                                                                                                               |
| `./element` | `defineInstallElement(app, { studio, stylesheet })`: `<curlytail-widget>` and `<curlytail-layout>` with an app's kit, reading each library where `studio` publishes it (`indexAt(studio)`): what an install's element is built from                                                                                                                                                                                                                                                                                                                                       |
| `./deploy`  | In Node, before a deploy: `checkInstall({ studio, address, folder, from, headers })`, whether every library running the build still draws what's live and in preview with it, as the studio answers; `nameStudio(folder, studio)`, the environment's studio written into `app.json`; `isLocalStudio(address)`                                                                                                                                                                                                                                                             |
| `./node`    | In Node, with no studio page open: `kitFromApp(address, { cache })`, the app installed at an address loaded as a studio's page loads it, its studio entry kept by version in the temp folder and run once a version with this process's Vue and Curlytail, or why not (`{ problem }`); `buildsClient(client)`, `editedApp` and `withEditedAt`, a library's apps read and the one it's edited with moved                                                                                                                                                                   |
| `./server`  | Its server part, `buildsServer({ suggested, fetch })` (the default export with neither): each library's apps at `/api/builds/libraries/`, and `builds`, a service, for what's installed at a library's app and what its kit can draw, read live                                                                                                                                                                                                                                                                                                                           |
| `./studio`  | Its studio part, `buildsStudio({ followInstalls })` (the default export without): each library's app loaded from its address, once an address (`app`, a service), Settings → Apps, what's installed on its overview, and why a library can't open without one; `builtInApp(address)`, an app for `createStudioApp`'s `app`, for a library naming none                                                                                                                                                                                                                     |
| `./vite`    | `curlytail({ id, name, entry, webviews, at, webviewsAt, preview, element, devStudio, label })`, Vite's plugin installing the app and its webviews' pages beside its pages at `at` (`/curlytail/`), or the pages at `webviewsAt`: served by `vite dev`, rebuilt on every change, and written into the site by `vite build`, its files in a folder of their version; options it can't use stop it with a sentence. `sharedFromThePage()`, for any other build a Curlytail page loads (a kit extension): Vue and Curlytail left out, each import of one a lookup on the page |

## A library's apps

A library names its apps, any number, each where it's installed (Production, Staging, a developer's), and which it's
edited with (`edit`, else its first): `{ apps: [{ name, address }], edit }`, kept in the module's folder of the
library, so they go to the trash and back with it. A webview's library (`news.player`) has its library's. Nothing is
copied from an address: what's installed there is read each time it's asked, its `app.json` and, for a check, the kit
its build lists.

A dev server can give `buildsServer({ suggested })` in place of the default, to offer an app's dev install as a new
library's.

| Route                            | What it answers                                                                                                                                                                                                            |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/builds/libraries`      | Every library's apps that the person asking may see, `{ apps: { <library>: { apps, edit } }, suggested }`: `suggested` where a new library's app is offered, when the server's given one (`CURLYTAIL_APP`, in development) |
| `GET /api/builds/libraries/<id>` | A library's apps, each with what's installed at it now (`installed: { version, base, appJson }`) or why it couldn't be read (`problem`)                                                                                    |
| `PUT /api/builds/libraries/<id>` | Names its apps (`{ apps: [] }` forgets them), answering as `GET`. An app with no name, an address that isn't http(s), two of one name, or a webview's library is refused in a sentence                                     |

`builds`, the service, is for another module's route (a release checked against what's installed), each function given
that route's context: `appsOf(context, library)`; `libraryApp(context, library, which?)`, what's installed at one of
its apps (the one `which` names, else the one it's edited with) as `{ name, address, version, base, appJson }`, or
nothing when it names none, an address that can't be read a `ServerError` saying why; and `kitAt(app)`, what that
build's kit can draw (`studio/kit.json` from its `base`, a `KitManifest`), nothing when its `app.json` lists none, and
a `ServerError` when it lists one that can't be read, never nothing; and `running(context, { address })`, the
libraries with an app at that address, or `running(context, { app })`, every library one of whose apps has that app's
id installed, wherever it is (`unread`, those none of whose could be read to tell).

What answers across libraries, the app list and `running`, answers only about those the person asking may see: the
module store lists no library, so they're listed by the server's `sharing` service, as `/api/libraries` lists them
(every one for an admin, or where roles are off).

## In the studio

`buildsStudio()` provides `app`, the service the studio asks for a library's app. It reads every library's apps as
the studio starts, and loads a library's from the address of the one it's edited with: `<address>/app.json`, fresh,
then the studio entry from its `base`, with the studio's own Vue and Curlytail. An address is loaded once a page, so
two libraries on one app load it once, and the app built in (`builtInApp`) shares it. The library opens with that
app's kit, samples and widgets; a library naming none opens with the app built in, when the studio has one.

- **Settings → Apps** (`library-settings`): each app, its address and what's installed there now, as the server reads
  it (or why it can't), Edit with this, Edit and Remove, and Add an app. Changing the app a library opened with
  reloads the page, as what's open was drawn with the other.
- **The overview** (`library-pills`): a pill for what's installed at each app, to its Settings.
- **No app** (`app-missing`): a library naming none, or whose app didn't load, says so and why, with its Apps to say
  where it is; **Use** the address the server suggests (`CURLYTAIL_APP`, in development) or most libraries have, and
  **Try again** for one that didn't load. Once it's named, the library opens, with no reload.
- **`followInstalls`**: every 2 seconds, the version at each address the page loaded; once one's another (or one that
  didn't load has one), the page reloads, once, as soon as that loses nothing (nothing held, typed or in a dialog).
  For development, where an app's dev install is rebuilt on every change.

## Before a deploy

One build goes to every environment: build once, then name each one's studio as it's deployed, so staging and
production run the very files that were checked and differ only in `app.json`.

```ts
import { checkInstall, nameStudio } from '@curlytail/builds/deploy'

const named = await nameStudio('dist/curlytail', process.env.STUDIO)
if (named.problem) throw new Error(named.problem)
const found = await checkInstall({ studio: process.env.STUDIO, address: 'https://news.example.com/curlytail', folder: 'dist/curlytail' })
if (found.problem || found.problems.length) throw new Error(found.problem ?? found.problems.map((each) => each.problem).join('\n'))
```

- **`nameStudio(folder, studio)`** writes `studio` into the install's `app.json`, keeping the rest, and answers it; one
  on this machine (`localhost`, `127.0.0.1`, `*.localhost`) or none is refused in a sentence (`{ problem }`), as readers
  couldn't reach it.
- **`checkInstall({ studio, address, folder, from, headers })`** reads the install's `app.json` and its kit
  (`studio/kit.json`), from `folder`, a build on this machine, or `from`, an install already uploaded that a deploy is
  about to switch to, and asks the studio (the releases module's `POST /api/releases/installs/check`) whether the
  libraries at `address` (else every library running the app, by its id) still draw their Live and Preview releases
  with it, of those its sign-in may see: every one for an admin's (a script's client in the admins' list). It answers `{ checked, problems, unread }`, each found `{ library, channel, release, problem? }`, a problem
  naming the library, the release and what it can't draw; or `{ problem }` when the install or the studio couldn't be
  read. `headers` sign in to the studio.

## The `app.json` format

```json
{
  "format": 1,
  "id": "news",
  "name": "News",
  "version": "be063c4c9239",
  "label": "5.20.0",
  "base": "be063c4c9239/",
  "studio": "https://studio.example.com",
  "files": ["studio/index.js", "studio/style.css"],
  "webviews": { "page": "../webviews/page/" },
  "preview": "/news.html?library={library}"
}
```

| Field      | What it is                                                                                                                                                                                             |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `format`   | This format's number, `1`. A newer one is refused in a sentence (deploy the studio again); an older one is read: format 0 said none, and listed `webviews` as ids, each page at `<base>webviews/<id>/` |
| `id`       | The app's id, letters, digits and dashes: what's published for it is kept under it                                                                                                                     |
| `name`     | Its name, for people; its id when it has none                                                                                                                                                          |
| `version`  | The build: a hash of its files, so it changes whenever they do, and a studio never draws with an old copy                                                                                              |
| `label`    | What people call the build (its tag), shown beside the version, never compared. Optional                                                                                                               |
| `base`     | Where the build's files are, from `app.json`: a folder of its version, so a new build never changes an old one's. Optional: beside `app.json`                                                          |
| `studio`   | The studio its libraries are published from, for the pages. Optional                                                                                                                                   |
| `files`    | The build's files, from `base`: `studio/index.js`, the studio entry, `studio/style.css` when it has styles, `studio/kit.json`, what its kit can draw, and `element/` when it has the element           |
| `webviews` | Each webview's page, by id, from `app.json`. Optional                                                                                                                                                  |
| `preview`  | The site's page that shows a library, from its root or whole. `previewPage` fills `{library}`, `{feed}` (`all` when none is picked), `{origin}` (the site's) and `{studio}`. Optional                  |

`studio/index.js` is an ES module whose default export is `defineApp({ id, name, kit, samples, widgets, layouts, context,
sampleKey, inspector, webviews, samplesFrom, previewFiles, branding, ai })`: `widgets` and `layouts` what a new library
starts with, `context` what its widgets and layouts read of the app while they're edited, `sampleKey` what tells two
samples apart (their `id`, else), `inspector` the options for visual editing it reads (`fieldHints`, the app's own field
names for the built-in blocks), `samplesFrom(json, url)` a feed's samples from its JSON, `previewFiles({ library,
samples })` the files the app's page reads as a site of its own, made from a library's samples, `branding` the studio's
`{ name, logo, paw }` (each mark an SVG) where its settings give none, `ai` its words for the AI (`guide`, its
examples for the rules by name, and `suggestions`, what its ask boxes offer to start from, each `{ id, title, prompt }`),
and `webviews` the pages it opens whole, each `{ id, name, description, icon, kit, samples, widgets, layouts, parts,
context }`, its `parts` the widgets (by id) or layouts (`{ layout: id }`) its page draws by name. A build writes what each
webview's kit can draw beside its page, `webviews/<id>/kit.json`, which a release's parts for it are checked against
(`kitAt(app, webview)`), and a library's app loaded from its address says where each page is (`webviewPages`, from
`app.json`'s `webviews`). It imports
Vue and Curlytail by name and gets the studio's own, so they're left out of its build.

## The plugin

```ts
import { curlytail } from '@curlytail/builds/vite'

export default { plugins: [vue(), curlytail({ id: 'news', name: 'News', entry: './src/studio.ts' })] }
```

- `vite dev` serves the app's pages as always, and the install at `at`: the studio entry, each webview's page and the
  element, built with a Vite of the plugin's own into `node_modules/.curlytail/<id>/` and again whenever one or what it
  imports changes, then what its kits can draw and `app.json`, whose version changes with them, so a studio checks a
  release against what you're working on as it would against a build. Any origin may read it, and nothing caches it.
- `vite build` writes the install into the site's build at `at`, minified: its files in a folder of their version
  (`<at><version>/`), so a new build never changes one a page still has open, and `app.json` beside it saying which
  (`base`). Building twice with no change gives the same folder. With it, `studio/kit.json`: what the kit can draw
  (`kitManifest`), worked out by running the studio entry in Node as the build sees it, for a studio to check a
  release against; a studio entry that can't load, or exports no app with a kit, stops the build saying why.

`webviews` names each webview's page by its id, `{ 'story-page': '../story-page' }`: a folder with a Vite app in it
(its own `vite.config.ts`, when it has one, and its `index.html`), from the app's folder. Each is built into the
install at `webviews/<id>/`, beside what its kit can draw, its files' addresses from its own folder, so it opens
wherever the install is, and `app.json`'s `webviews` says where; on the page, `import.meta.env.CURLYTAIL_INSTALL` is
the install's folder from its own, where it reads `app.json` for its studio (`useWebview`'s `install`). A page for a
webview the studio entry hasn't got stops the build saying so. With `webviewsAt` (`/news/webviews/`, outside the
install), each page is at `<webviewsAt><id>/` in the site instead, an address no build changes, for a native app that
opens a webview only on its own trusted domains: `app.json`'s `webviews` says where from the install
(`../news/webviews/story-page/`), what its kit can draw stays in the version's folder for a studio to check against,
and `vite dev` serves it there too. A page is built in the app's own process, inside its dev
server in `vite dev`, so its config makes its own Vue plugin rather than sharing one another config has.

A host may cache a version's folder for good, as it never changes, and `app.json` only briefly: it's what says which
version a page loads.

`app.json` names the studio its libraries are published from: `STUDIO` where the site's built, else `devStudio`, the
studio you work with. A build for readers whose `app.json` would name a studio on this machine says so, as readers
couldn't reach it: one build goes to many places, each naming its own as it's deployed. Its `label` is what people
call it: `APP_LABEL`, else `label`, else its commit's tag.

With `element` (`true`, the studio entry's kit, or a module of the app's whose default export is `{ kit, context }`,
to leave out what only a studio needs), the build has `element/build.js` and `build.css` too, `<curlytail-widget>` and
`<curlytail-layout>` with Vue and Curlytail in them, and `element.js` beside `app.json`, at an address that never
changes: a plain page loads it, it reads `app.json`, then defines the installed version's elements, reading each
library from the studio `app.json` names.

```html
<script type="module" src="https://news.example.com/curlytail/element.js"></script>
<curlytail-widget library="news" widget="pull-quote"></curlytail-widget>
```

Either way the studio entry is built with the app's aliases, Vue and Curlytail left out of it: each import of one is a
lookup on the page that loads it (`@curlytail/core/shared`), by the names the bundler wrote for it: none is read from
the module as it builds, and one the page's copy lacks throws a sentence where it's used.

`sharedFromThePage()` does the same for any other build a Curlytail page loads, a kit extension written in Vue say:
its Vue and Curlytail are the page's (a studio's, an app's or an element's), never a second copy, which would draw
nothing; an alias in its config that would run one from source is dropped.

```ts
import { sharedFromThePage } from '@curlytail/builds/vite'

export default { plugins: [vue({ customElement: true }), sharedFromThePage()], build: { lib: { entry: 'src/index.ts', formats: ['es'] } } }
```

`test/appJson.spec.ts` reads installs written by hand to this format, so it holds without the plugin.
