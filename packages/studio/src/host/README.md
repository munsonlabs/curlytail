# studio/src/host

`createHost.ts` makes the host from the pieces here, then each module's services (`provides(host)`), then runs each
module's `setup(host)`.

| File                  | What it is                                                                                                                                                                      |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createHost.ts`       | `createHost(options)`: the client, the libraries, the app and each library's own, `workspaceFor`, the settings, branding, fonts and images, `feedFor`, `phoneFor`, the services |
| `libraryWorkspace.ts` | What an app's library is edited with: the app's kit (with the library's own blocks), its template, its samples, its look, and saving its preview's files when they've changed   |
| `librarySamples.ts`   | A library's samples: what the server keeps for it (`{ feeds, list }`), each feed's loaded side by side, else the app's; `setSamples` keeps what's beside its feeds              |
| `studioSettings.ts`   | The studio's settings from its server, read once: a part by name, saved by name, its addresses and its feed                                                                     |
| `branding.ts`         | Its name, mark and paw: the settings', else the app's, else what it's given; a mark `null` until it's known which                                                               |
| `brandingMark.ts`     | Which SVG a mark is, and the one this browser drew last, so a page never flashes Curlytail's before the studio's own                                                            |
| `libraryFonts.ts`     | Each library's fonts, read as it opens: the families its uploads are of, and the stylesheets to link                                                                            |
| `libraryImages.ts`    | Each library's uploaded images, a webview's its library's, each with its whole address                                                                                          |
