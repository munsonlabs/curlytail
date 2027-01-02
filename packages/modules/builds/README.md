<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/builds.svg" width="176" height="176" alt="Curlytail Builds">

# @curlytail/builds

</div>

Each library's app, read where it's installed: its `app.json`, its studio entry, and the parts that load it.

In the docs: [Builds](https://curlytail-docs.pages.dev/studio-package/the-studio/builds), with the plugin, `app.json`
and the studio entry. A studio lists it as `@curlytail/studio/modules/builds`, and an app imports `./entry`, `./vite`,
`./element` and `./deploy` as the studio's entries of the same names.

## Entries

| Entry       | What it is                                                                                     |
| ----------- | ---------------------------------------------------------------------------------------------- |
| `.`         | Reading an install: `readAppJson`, `APP_JSON_FORMAT` and `previewPage`                         |
| `./entry`   | `defineStudioEntry(app)`: an app's studio entry, its default export, checked                   |
| `./element` | `defineInstallElement(app, { studio, stylesheet })`, what an install's element is built from   |
| `./deploy`  | Checks in Node before a deploy: `checkInstall`, `nameStudio` and `isLocalStudio`               |
| `./node`    | An app and a library's apps in Node, with no studio page open (`loadAppInNode`)                |
| `./server`  | Its server part, `buildsServer({ suggested, fetch, onThisMachine })`, and the `builds` service |
| `./studio`  | Its studio part, `buildsStudio({ followInstalls })`, and `builtInApp(address)`                 |
| `./vite`    | `curlytail(options)`, Vite's plugin that installs the app, and `sharedFromThePage()`           |

## Changing it

- An install is all a studio reads: `<address>/app.json`, then the studio entry it names, run with the studio's own
  Vue and Curlytail (`@curlytail/core/shared`). So the app and the studio deploy apart.
- `./entry` imports nothing but the rule for an app's id and `defineWebview`'s check, as every studio entry carries
  them, so the page's Vue and Curlytail stay out of it.
- The element's build imports `@curlytail/studio/element`, what the app installs, never this package by its own name.
- Nothing is copied from an address. What's installed is read each time it's asked, so a studio edits with the kit
  the app has now.
- `test/appJson.spec.ts` reads installs written by hand to the format, so the format holds without the plugin. Format 0
  said none, and listed `webviews` as ids, each page at `<base>webviews/<id>/`.

## A library's apps

A library's apps are `{ apps: [{ name, address }], edit }`, kept in the module's folder of the library, so they go to
the trash and back with it. A webview's library (`news.player`) has its library's.

| Route                            | What it answers                                          |
| -------------------------------- | -------------------------------------------------------- |
| `GET /api/builds/libraries`      | Every library's apps the person may see, and `suggested` |
| `GET /api/builds/libraries/<id>` | A library's apps, each with what's installed at it now   |
| `PUT /api/builds/libraries/<id>` | Names a library's apps (`{ apps: [] }` forgets them)     |

`builds`, the service, is for another module's route (a release checked against what's installed):

| Function                               | What it gives                                                     |
| -------------------------------------- | ----------------------------------------------------------------- |
| `appsOf(context, library)`             | A library's apps                                                  |
| `libraryApp(context, library, which?)` | What's installed at one of them, else at the one it's edited with |
| `kitAt(app)`                           | What that build's kit can draw (`studio/kit.json`)                |
| `running(context, { address \| app })` | The libraries with an app at that address, or with that app's id  |

- An address that can't be read is a `ServerError` saying why, never nothing. `running` also gives `unread`.
- What answers across libraries answers only about those the person may see, listed by the server's `sharing`.

## In the studio

- `buildsStudio()` provides `app`, the service the studio asks for a library's app.
- An address is loaded once a page, so two libraries on one app load it once, and `builtInApp` shares it.
- Changing the app a library opened with reloads the page, as what's open was drawn with the other.
- `followInstalls` polls each address every 2 seconds and reloads once a version changes, only when that loses nothing.

## The plugin

- `vite dev` builds the install into `node_modules/.curlytail/<id>/` with a Vite of its own, again on every change, and
  writes `kit.json` and `app.json`. A studio checks a release against it as it would against a build.
- `vite build` writes each version to `<base><version>/`, and building twice with no change gives the same folder.
- A webview's page is built in the app's own process, so its config makes its own Vue plugin rather than share one.
- Shared modules are looked up on the page by the names the bundler wrote, and none is read as it builds. One the
  page's copy lacks throws a sentence where it's used.
- `sharedFromThePage()` drops an alias that would run Vue or Curlytail from source, as a second copy would draw nothing.
