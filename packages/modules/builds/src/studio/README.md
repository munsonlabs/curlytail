# builds/src/studio

The module's studio part. It loads each library's app from where it's installed, so the studio edits its widgets with
what the app has now, with any number of apps in one studio.

| File                  | What it is                                                                         |
| --------------------- | ---------------------------------------------------------------------------------- |
| `appService.ts`       | `appService(host, { followInstalls })`, the `app` service                          |
| `appAt.ts`            | `appAt(address, { retry })`: an address's app, loaded once a page; `loaded`        |
| `loadApp.ts`          | `loadAppAt(address)`: an app loaded from its `app.json`, or why not                |
| `builtInApp.ts`       | `builtInApp(address)`: the app a studio is built with, for a library naming none   |
| `followInstalls.ts`   | `followInstalls(…)`: the page reloaded once an address it loaded has a new version |
| `offeredAddress.ts`   | `addressToOffer`: the address a library naming none is offered                     |
| `appMissing.ts`       | `missingApp`: what the studio says of a library it can't open                      |
| `LibraryApps.vue`     | Settings → Apps (`library-settings`): a library's apps, and Add an app             |
| `AppRow.vue`          | One app: its name, address and what's installed there, and its controls            |
| `LibraryAppPills.vue` | A pill on the overview (`library-pills`) for what's installed at each app          |
| `AppMissing.vue`      | `app-missing`: why a library can't open, and how to give it an app                 |
| `importEntry.ts`      | The entry's `import()`, on its own so a test can stand in for it                   |
| `addStylesheet.ts`    | A stylesheet on the page, once, resolved once it's loaded                          |
| `buildsIcons.ts`      | The Lucide icons its parts draw beyond pegboard's, the editor's and the studio's   |

**`appService.ts`** gives:

- `load`, every library's apps read as the studio starts;
- `appOf`, a library's app (`null` while it loads, nothing when it names none), and `problemOf`, why it didn't load;
- `appAt`, an address's app, and `problemAt`, why it didn't load;
- `setApps` and `setAddress`, naming them, and `libraryApps`, what the server reads at each;
- `pagesOf`, the pages another of a library's apps opens, read once from its `app.json` alone;
- `offeredAddress`, the address a new library is offered.

**`appAt.ts`** loads an address's app once a page, whichever libraries name it and whether it's built in. `loaded` is
what's in so far, and `retry` loads again one that didn't load.

**`loadApp.ts`** reads `<address>/app.json` fresh (`readInstalled`, `cache: 'no-store'`).

- It imports the studio entry from its `base`, once `shareModules(OPTIONAL_ENTRIES)` (`@curlytail/core/shared`) has put
  the studio's own Vue and Curlytail where the entry finds them, core's icon and video entries among them
  (`../optionalEntries.ts`). The entry's `studio/style.css` goes on the page first, when it has one.
- What it shares with Node, the version's base and the app made of its entry and `app.json`, is `../installedApp.ts`.
- `installedPages` gives the pages the install opens: its `preview` whole, `previewAt`, and each webview's.
- When it can't load, it says why in a sentence, never thrown.

**`builtInApp.ts`** gives the app as `createStudioApp`'s `app` takes it. It's loaded with `appAt`, and its problem is
thrown as the sentence the studio shows. There's none without an address.

**`followInstalls.ts`** takes `{ loaded, versionAt, canReload, reload }`. It reloads the page once, when an address it
loaded from has another version installed (or one that hadn't loaded has one), as soon as that loses nothing.

**`offeredAddress.ts`** offers the server's suggestion, else where most libraries have theirs.

**`appMissing.ts`** says either that the library's app didn't load, or that it names none.

**`LibraryApps.vue`** is pegboard's `Card`, with an `AppRow` for each app (read, or given as `read`), and Add an app. A
change to the app a library opened with reloads the page. For whoever can't name its apps (`host.access.whyNotCall`, by
`BUILDS_PATHS`), Add an app and each row's controls are off, saying who can.

**`AppRow.vue`** shows what's installed with a `StatusDot`, and has Edit with this, Edit and Remove. It's a form when
it's edited or added, its address checked with sitereader's `webAddressProblem`. With `cantChange`, each control is off
through `DisabledReason`, and the form's fields too.

**`LibraryAppPills.vue`** reads what's installed before it's drawn, and each pill leads to the library's Settings.

**`AppMissing.vue`** has Use the offered address (only for whoever can name its apps), Try again, and the library's Apps
to say where its app is. It's drawn once they're read.
