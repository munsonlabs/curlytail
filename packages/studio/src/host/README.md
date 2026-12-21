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

**`createHost.ts`** brings together the client, the libraries, the app and each library's own, `workspaceFor`, the
settings, branding, fonts and images, `feedFor`, `phoneFor` and the services.

**`access.ts`.** `me` comes from the server's `/api/me`, read once with the libraries. Until the server says, everything
is allowed, as with no roles.

- `can(role, library)` goes by the role the list of libraries gives each, else the one across the studio. `whyNot` is
  the sentence a control that's off says.
- `canCall(route, library)` and `whyNotCall` do the same by the least role a route needs. That's read with the sdk's
  `routeFor`, from the server's routes and each module's, which `createHost` gives it.
- A route in neither throws a `[curlytail]` sentence.

**`libraryWorkspace.ts`** gives the app's kit with the library's own blocks, and saves its preview's files when they've
changed.

**`librarySamples.ts`.** The server keeps a library's samples as `{ feeds, list }`. Each feed is loaded side by side,
else the app's samples are used.

- `setSamples` keeps what's beside its feeds.
- `setFeeds` loads others, keeping none when none of them loads.
- `pasteSamples` keeps a list alone, or none for the app's again.
- `ownSamples` says whether it has any of its own.

**`branding.ts`.** The name, mark and paw are the settings', else what the studio is given, else the app's, else
Curlytail's paw (`CurlytailPaw`, the editor's). A mark is `null` until it's known which. The `accent` and the home
page's `welcome` are the settings' alone, and `appBranding` is the app's own.

**`brandingMark.ts`** remembers the mark this browser drew last, so a page never flashes Curlytail's before the
studio's own.

**`libraryFonts.ts`.** The made stylesheet is stamped by its faces, so it's asked for again as they change. `saveFonts`,
`addFonts` and `removeFont` change them. `addFonts` adds one file after another, picked or a site's own as the AI copied
them, and the first refused stops the rest.
