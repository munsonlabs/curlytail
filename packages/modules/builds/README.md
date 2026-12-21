<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/builds.svg" width="176" height="176" alt="Curlytail Builds">

# @curlytail/builds

</div>

Each library's app, read where it's installed: its `app.json`, its studio entry, and the parts that load it.

An app's install is a folder its site serves, with `app.json` at its top. Anything may write it, and it's all a studio
reads. The studio loads `<address>/app.json`, then the studio entry it names, with the studio's own Vue and Curlytail
(`@curlytail/core/shared`).

- The app and the studio deploy apart.
- The studio edits an app's widgets with the kit the app has now.
- One studio has libraries for any number of apps.

The stories feed installs with its plugin (`./vite`).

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

| Entry       | What it is                                                                                   |
| ----------- | -------------------------------------------------------------------------------------------- |
| `.`         | Reading an install: `readAppJson`, `APP_JSON_FORMAT` and `previewPage`                       |
| `./app`     | `defineApp(app)`: an app's studio entry, its default export, checked                         |
| `./element` | `defineInstallElement(app, { studio, stylesheet })`, what an install's element is built from |
| `./deploy`  | Checks in Node before a deploy: `checkInstall`, `nameStudio` and `isLocalStudio`             |
| `./node`    | An app and a library's apps in Node, with no studio page open                                |
| `./server`  | Its server part, `buildsServer({ suggested, fetch })`, and the `builds` service              |
| `./studio`  | Its studio part, `buildsStudio({ followInstalls })`, and `builtInApp(address)`               |
| `./vite`    | `curlytail(options)`, Vite's plugin that installs the app, and `sharedFromThePage()`         |

- **`.`** gives `readAppJson(json, address)`: `app.json` as this Curlytail reads it, or why not in a sentence.
  `previewPage(preview, { address, library, studio, feed })` fills in the site's preview page.
- **`./app`** throws a sentence for what's wrong with the app. It imports nothing but the rule for an app's id, so a
  studio entry carries a few lines of it.
- **`./element`** gives `<curlytail-widget>` and `<curlytail-layout>` with an app's kit. Each reads its library where
  `studio` publishes it (`indexAt(studio)`).
- **`./deploy`.** `checkInstall({ studio, address, folder, from, headers })` asks the studio whether every library
  running the build still draws what's live and in preview with it. `nameStudio(folder, studio)` writes the
  environment's studio into `app.json` (see [Before a deploy](#before-a-deploy)).
- **`./node`.** `kitFromApp(address, { cache })` loads the app installed at an address as a studio's page loads it, or
  says why not (`{ problem }`). Its studio entry is kept by version in the temp folder, and run once a version with this
  process's Vue and Curlytail. `buildsClient(client)` reads a library's apps. `editedApp` gives the one it's edited
  with, and `withEditedAt` moves that one to another address.
- **`./server`.** The default export is `buildsServer()` with neither option. It serves each library's apps at
  `/api/builds/libraries/`. `builds`, its service, reads live what's installed at a library's app and what its kit can
  draw.
- **`./studio`.** The default export is `buildsStudio()` with no option. It loads each library's app from its address,
  once an address (`app`, a service), and adds Settings → Apps, what's installed on the overview, and why a library
  can't open without one. `builtInApp(address)` is an app for `createStudioApp`'s `app`, for a library naming none.
- **`./vite`.** `curlytail({ id, name, entry, webviews, at, webviewsAt, preview, element, devStudio, label })` installs
  the app and its webviews' pages beside the site's pages at `at` (`/curlytail/`), or the pages at `webviewsAt`.
  `vite dev` serves them, rebuilt on every change, and `vite build` writes them into the site, in a folder of their
  version. An option it can't use stops it with a sentence. `sharedFromThePage()` is for any other build a Curlytail
  page loads (a kit extension): Vue and Curlytail are left out, each import of one a lookup on the page. See
  [The plugin](#the-plugin).

## A library's apps

A library names its apps, any number, each where it's installed (Production, Staging, a developer's). It also names the
one it's edited with (`edit`, else its first): `{ apps: [{ name, address }], edit }`. This is kept in the module's
folder of the library, so it goes to the trash and back with it. A webview's library (`news.player`) has its library's
apps.

Nothing is copied from an address. What's installed there is read each time it's asked: its `app.json` and, for a
check, the kit its build lists.

A dev server can give `buildsServer({ suggested })` in place of the default, to offer an app's dev install as a new
library's.

| Route                            | What it answers                                        |
| -------------------------------- | ------------------------------------------------------ |
| `GET /api/builds/libraries`      | Every library's apps that the person asking may see    |
| `GET /api/builds/libraries/<id>` | A library's apps, each with what's installed at it now |
| `PUT /api/builds/libraries/<id>` | Names a library's apps (`{ apps: [] }` forgets them)   |

- **`GET /api/builds/libraries`** answers `{ apps: { <library>: { apps, edit } }, suggested }`. `suggested` is where a
  new library's app is offered, when the server's given one (`CURLYTAIL_APP`, in development).
- **`GET /api/builds/libraries/<id>`** gives each app `installed: { version, base, appJson }`, or `problem` when it
  couldn't be read.
- **`PUT /api/builds/libraries/<id>`** answers as `GET`. It refuses in a sentence an app with no name, an address that
  isn't http(s), two apps of one name, or a webview's library.

`builds`, the service, is for another module's route (a release checked against what's installed). Each function is
given that route's context.

| Function                               | What it gives                                                                       |
| -------------------------------------- | ----------------------------------------------------------------------------------- |
| `appsOf(context, library)`             | A library's apps                                                                    |
| `libraryApp(context, library, which?)` | What's installed at one of its apps, as `{ name, address, version, base, appJson }` |
| `kitAt(app)`                           | What that build's kit can draw (`studio/kit.json` from its `base`, a `KitManifest`) |
| `running(context, { address })`        | The libraries with an app at that address                                           |
| `running(context, { app })`            | Every library where one of its apps has that app's id installed, wherever it is     |

- `libraryApp` reads the app `which` names, else the one it's edited with. It gives nothing when the library names none,
  and a `ServerError` saying why when an address can't be read.
- `kitAt` gives nothing when the `app.json` lists no kit. When it lists one that can't be read, it gives a
  `ServerError`, never nothing.
- `running` also gives `unread`: the libraries none of whose apps could be read to tell.

What answers across libraries (the app list and `running`) answers only about those the person asking may see. The
module store lists no library, so they're listed by the server's `sharing` service, as `/api/libraries` lists them:
every one for an admin, or where roles are off.

## In the studio

`buildsStudio()` provides `app`, the service the studio asks for a library's app. It reads every library's apps as the
studio starts. It loads a library's app from the address of the one it's edited with: `<address>/app.json`, fresh, then
the studio entry from its `base`, with the studio's own Vue and Curlytail.

An address is loaded once a page, so two libraries on one app load it once, and the app built in (`builtInApp`) shares
it. The library opens with that app's kit, samples and widgets. A library naming none opens with the app built in, when
the studio has one.

- **Settings → Apps** (`library-settings`) lists each app with its address and what's installed there now, as the
  server reads it (or why it can't). Each has Edit with this, Edit and Remove, and there's Add an app. Changing the app
  a library opened with reloads the page, as what's open was drawn with the other.
- **The overview** (`library-pills`) has a pill for what's installed at each app, leading to its Settings.
- **No app** (`app-missing`) shows for a library naming none, or whose app didn't load. It says so and why, with the
  library's Apps to say where it is. **Use** takes the address the server suggests (`CURLYTAIL_APP`, in development) or
  the one most libraries have. **Try again** is for one that didn't load. Once an app is named, the library opens, with
  no reload.
- **`followInstalls`** checks the version at each address the page loaded, every 2 seconds. Once one changes (or one
  that didn't load has one), the page reloads once, as soon as that loses nothing (nothing held, typed or in a dialog).
  It's for development, where an app's dev install is rebuilt on every change.

## Before a deploy

One build goes to every environment. Build once, then name each environment's studio as it's deployed. Staging and
production then run the very files that were checked, and differ only in `app.json`.

```ts
import { checkInstall, nameStudio } from '@curlytail/builds/deploy'

const named = await nameStudio('dist/curlytail', process.env.STUDIO)
if (named.problem) throw new Error(named.problem)
const found = await checkInstall({ studio: process.env.STUDIO, address: 'https://news.example.com/curlytail', folder: 'dist/curlytail' })
if (found.problem || found.problems.length) throw new Error(found.problem ?? found.problems.map((each) => each.problem).join('\n'))
```

- **`nameStudio(folder, studio)`** writes `studio` into the install's `app.json`, keeping the rest, and answers it. A
  studio on this machine (`localhost`, `127.0.0.1`, `*.localhost`), or none, is refused in a sentence (`{ problem }`),
  as readers couldn't reach it.
- **`checkInstall({ studio, address, folder, from, headers })`** reads the install's `app.json` and its kit
  (`studio/kit.json`). It reads them from `folder`, a build on this machine, or from `from`, an install already uploaded
  that a deploy is about to switch to. It then asks the studio (the releases module's
  `POST /api/releases/installs/check`) whether the libraries at `address` still draw their Live and Preview releases
  with it. With no `address`, it asks about every library running the app, by its id. It checks those its sign-in may
  see: every one for an admin's (a script's client in the admins' list). `headers` sign in to the studio.
- It answers `{ checked, problems, unread }`, each found `{ library, channel, release, problem? }`. A problem names the
  library, the release and what it can't draw. It answers `{ problem }` when the install or the studio couldn't be
  read.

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

| Field      | What it is                                                                               |
| ---------- | ---------------------------------------------------------------------------------------- |
| `format`   | This format's number, `1`                                                                |
| `id`       | The app's id, in letters, digits and dashes; what's published for it is kept under it    |
| `name`     | Its name, for people; its id when it has none                                            |
| `version`  | The build: a hash of its files, so it changes whenever they do                           |
| `label`    | What people call the build (its tag), shown beside the version, never compared. Optional |
| `base`     | Where the build's files are, from `app.json`: a folder of its version. Optional          |
| `studio`   | The studio its libraries are published from, for the pages. Optional                     |
| `files`    | The build's files, from `base`                                                           |
| `webviews` | Each webview's page, by id, from `app.json`. Optional                                    |
| `preview`  | The site's page that shows a library, from its root or whole. Optional                   |

- **`format`.** A newer format is refused in a sentence: deploy the studio again. An older one is read. Format 0 said
  none, and listed `webviews` as ids, each page at `<base>webviews/<id>/`.
- **`version`** changing with the files means a studio never draws with an old copy.
- **`base`** is a folder of the version, so a new build never changes an old one's. Without it, the files are beside
  `app.json`.
- **`files`** are `studio/index.js`, the studio entry; `studio/style.css` when it has styles; `studio/kit.json`, what
  its kit can draw; and `element/` when it has the element.
- **`preview`** is filled by `previewPage`: `{library}`, `{feed}` (`all` when none is picked), `{origin}` (the site's)
  and `{studio}`.

### The studio entry

`studio/index.js` is an ES module whose default export is `defineApp({ id, name, kit, samples, widgets, layouts,
context, sampleKey, inspector, webviews, samplesFrom, previewFiles, branding, ai })`. It imports Vue and Curlytail by
name and gets the studio's own, so they're left out of its build.

| Option                               | What it is                                                                         |
| ------------------------------------ | ---------------------------------------------------------------------------------- |
| `widgets`, `layouts`                 | What a new library starts with                                                     |
| `context`                            | What its widgets and layouts read of the app while they're edited                  |
| `sampleKey`                          | What tells two samples apart (else their `id`)                                     |
| `inspector`                          | The options for visual editing it reads                                            |
| `samplesFrom(json, url)`             | A feed's samples from its JSON                                                     |
| `previewFiles({ library, samples })` | The files the app's page reads as a site of its own, made from a library's samples |
| `branding`                           | The studio's `{ name, logo, paw }` (each mark an SVG) where its settings give none |
| `ai`                                 | Its words for the AI                                                               |
| `webviews`                           | The pages it opens whole                                                           |

- **`inspector`** has `fieldHints`, the app's own field names for the built-in blocks.
- **`ai`** has `guide`, its examples for the rules by name, and `suggestions`: what its ask boxes offer to start from,
  each `{ id, title, prompt }`.
- **`webviews`** are each `{ id, name, description, icon, kit, samples, widgets, layouts, parts, context }`. A
  webview's `parts` are the widgets (by id) or layouts (`{ layout: id }`) its page draws by name.
- A build writes what each webview's kit can draw beside its page, `webviews/<id>/kit.json`. A release's parts for it
  are checked against that (`kitAt(app, webview)`).
- A library's app loaded from its address says where each page is (`webviewPages`, from `app.json`'s `webviews`).

## The plugin

```ts
import { curlytail } from '@curlytail/builds/vite'

export default { plugins: [vue(), curlytail({ id: 'news', name: 'News', entry: './src/studio.ts' })] }
```

- **`vite dev`** serves the app's pages as always, and the install at `at`: the studio entry, each webview's page and
  the element. A Vite of the plugin's own builds them into `node_modules/.curlytail/<id>/`, and again whenever one, or
  what it imports, changes. Then it writes what its kits can draw and `app.json`, whose version changes with them. So a
  studio checks a release against what you're working on as it would against a build. Any origin may read it, and
  nothing caches it.
- **`vite build`** writes the install into the site's build at `at`, minified. Its files go in a folder of their
  version (`<at><version>/`), so a new build never changes one a page still has open. `app.json` beside it says which
  (`base`). Building twice with no change gives the same folder.
- The build also writes `studio/kit.json`, what the kit can draw (`kitManifest`), for a studio to check a
  release against. It's worked out by running the studio entry in Node as the build sees it. A studio entry that can't
  load, or exports no app with a kit, stops the build saying why.

**Webviews.** `webviews` names each webview's page by its id, `{ 'story-page': '../story-page' }`. Each is a folder with
a Vite app in it (its own `vite.config.ts`, when it has one, and its `index.html`), from the app's folder.

- Each is built into the install at `webviews/<id>/`, beside what its kit can draw. Its files' addresses are from its
  own folder, so it opens wherever the install is, and `app.json`'s `webviews` says where.
- On the page, `import.meta.env.CURLYTAIL_INSTALL` is the install's folder from its own. That's where it reads
  `app.json` for its studio (`useWebview`'s `install`).
- A page for a webview the studio entry hasn't got stops the build saying so.
- With `webviewsAt` (`/news/webviews/`, outside the install), each page is at `<webviewsAt><id>/` in the site instead.
  That's an address no build changes, for a native app that opens a webview only on its own trusted domains.
  `app.json`'s `webviews` says where from the install (`../news/webviews/story-page/`). What its kit can draw stays in
  the version's folder for a studio to check against, and `vite dev` serves it there too.
- A page is built in the app's own process, inside its dev server in `vite dev`. So its config makes its own Vue
  plugin, rather than sharing one another config has.

**Caching.** A host may cache a version's folder for good, as it never changes. It should cache `app.json` only
briefly: it's what says which version a page loads.

**The studio and the label.** `app.json` names the studio its libraries are published from: `STUDIO` where the site's
built, else `devStudio`, the studio you work with. A build for readers whose `app.json` would name a studio on this
machine says so, as readers couldn't reach it. One build goes to many places, each naming its own as it's deployed. Its
`label` is what people call it: `APP_LABEL`, else `label`, else its commit's tag.

**The element.** `element` is `true` (the studio entry's kit), or a module of the app's whose default export is
`{ kit, context }`, to leave out what only a studio needs. With it, the build has:

- `element/build.js` and `build.css`, `<curlytail-widget>` and `<curlytail-layout>` with Vue and Curlytail in them;
- `element.js` beside `app.json`, at an address that never changes. A plain page loads it. It reads `app.json`, then
  defines the installed version's elements, reading each library from the studio `app.json` names.

```html
<script type="module" src="https://news.example.com/curlytail/element.js"></script>
<curlytail-widget library="news" widget="pull-quote"></curlytail-widget>
```

Either way, the studio entry is built with the app's aliases, and Vue and Curlytail left out of it. Each import of one
is a lookup on the page that loads it (`@curlytail/core/shared`), by the names the bundler wrote for it. None is read
from the module as it builds, and one the page's copy lacks throws a sentence where it's used.

`sharedFromThePage()` does the same for any other build a Curlytail page loads, a kit extension written in Vue, say. Its
Vue and Curlytail are the page's (a studio's, an app's or an element's), never a second copy, which would draw nothing.
An alias in its config that would run one from source is dropped.

```ts
import { sharedFromThePage } from '@curlytail/builds/vite'

export default { plugins: [vue({ customElement: true }), sharedFromThePage()], build: { lib: { entry: 'src/index.ts', formats: ['es'] } } }
```

`test/appJson.spec.ts` reads installs written by hand to this format, so it holds without the plugin.
