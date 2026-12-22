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
| `LibraryApps.vue`     | Settings → Apps (`library-settings`): a library's apps, and Add an app             |
| `AppRow.vue`          | One app: its name, address and what's installed there, and its controls            |
| `LibraryAppPills.vue` | A pill on the overview (`library-pills`) for what's installed at each app          |
| `AppMissing.vue`      | `app-missing`: why a library can't open, and how to give it an app                 |
| `importEntry.ts`      | The entry's `import()`, on its own so a test can stand in for it                   |
| `addStylesheet.ts`    | A stylesheet on the page, once, resolved once it's loaded                          |
| `buildsIcons.ts`      | The Lucide icons its parts draw beyond pegboard's, the editor's and the studio's   |

- An address's app is loaded once a page (`appAt`), whichever libraries name it and whether it's built in.
- `loadApp.ts` reads `<address>/app.json` fresh (`cache: 'no-store'`), then imports the studio entry from its `base`
  once `shareModules(OPTIONAL_ENTRIES)` has put the studio's own Vue and Curlytail where the entry finds them. Its
  `studio/style.css` goes on the page first. A load that fails says why in a sentence, never thrown.
- `builtInApp.ts` throws its problem as the sentence the studio shows, as `createStudioApp`'s `app` expects.
- `followInstalls.ts` reloads the page once an address it loaded has another version, as soon as that loses nothing.
- `setAddress` reads the library's apps first, as those read when the studio opened are none if that read failed.
- Changing the app a library opened with reloads the page. For whoever can't name its apps (`host.access.whyNotCall`,
  by `BUILDS_PATHS`), every control is off through `DisabledReason`, saying who can.
