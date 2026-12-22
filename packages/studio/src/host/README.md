# studio/src/host

`createHost.ts` makes the host from the pieces here, then each module's services (`provides(host)`), then runs each
module's `setup(host)`.

| File                  | What it is                                                                                              |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| `createHost.ts`       | `createHost(options)`, the host every page and module part reaches                                      |
| `access.ts`           | `hostAccess`: who's signed in, and whether they may do something                                        |
| `libraryWorkspace.ts` | What an app's library is edited with: kit, template, samples, look, and its preview's files             |
| `librarySamples.ts`   | A library's samples: its feeds' and its own, else the app's                                             |
| `studioSettings.ts`   | The studio's settings from its server, read once: a part by name, saved by name, its addresses and feed |
| `branding.ts`         | The studio's name, mark, paw, accent and welcome, and the app's own branding                            |
| `brandingMark.ts`     | Which SVG a mark is, and the one this browser drew last                                                 |
| `libraryFonts.ts`     | Each library's fonts, read as it opens: their families, and the stylesheets to link                     |
| `libraryImages.ts`    | Each library's uploaded images, a webview's its library's, each with its whole address                  |
| `services.ts`         | `createServices()`: each module's `provides`, found by name                                             |
| `moduleParts.ts`      | `moduleParts(modules)`: the host's `partsAt`, `fetchParts` and `partsReady`, by place                   |
| `phone.ts`            | `libraryPhone`: the app's page on a library (`feedFor`), and the phone it's shown on (`phoneFor`)       |
| `template.ts`         | `templateOf(app)`, an app's template as this Curlytail reads it, and `startLibrary`, a library from it  |

## Changing it

- **Order.** The host's own pieces are made first, then every module's `provides(host)`, then every `setup(host)`, so
  what one module asks of another doesn't depend on the order they're listed in.
- **Access** (`access.ts`): until `/api/me` answers, everything is allowed, as with no roles. `canCall` reads a route's
  least role with the sdk's `routeFor`, from the server's routes and each module's. A route in neither throws a
  `[curlytail]` sentence.
- **Samples** are kept on the server as `{ feeds, list }`. Each feed is loaded side by side, else the app's are used.
- **Branding**: the name, mark and paw are the settings', else what the studio is given, else the app's, else
  Curlytail's paw. A mark is `null` until it's known, and `brandingMark.ts` remembers the last one drawn so a page never
  flashes Curlytail's before the studio's own.
- **Settings**: a part is saved with the rest as they were read, so while they couldn't be, `savePart` throws and the
  Settings page says why, its fields shut.
- **Parts**: `partsAt(place)` is every module's part at a place, each `lazy`, made once per place. `fetchParts(place)`
  fetches their code once, each part loaded taking its stand-in's place, and one that fails said in the console.
  `partsReady(place)` only reads whether they're in, so a computed can ask it.
- **Template**: `templateOf` brings a template's widgets and layouts up to the version this Curlytail reads, before
  anything compares with them.
- **Fonts**: the made stylesheet is stamped by its faces, so it's asked for again as they change. `addFonts` adds one
  file after another, and the first refused stops the rest.
