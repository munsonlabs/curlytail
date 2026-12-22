export const USAGE = `Usage: curlytail <command>, run in your app's folder

  curlytail describe              The kit as JSON: its blocks, sources, themes, tokens and icons
  curlytail samples               The kit's samples, as JSON
  curlytail validate <file>…      Every problem with each widget, and each icon its set hasn't got, or "ok"; ends
                                  with 1 on any error
  curlytail migrate <file>…       Each widget brought up to the version a studio writes and written back, saying
                                  what changed

  curlytail import <from> <to>    Every library of one studio copied to another, with its webviews, images and
                                  fonts: one the new studio has, or has in its trash, is left as it is. Releases
                                  aren't copied. Each studio's login is its own: CURLYTAIL_FROM_OIDC_ISSUER,
                                  _CLIENT_ID and _CLIENT_SECRET (and _OIDC_AUDIENCE), a client of its provider, or
                                  _TOKEN; the same with CURLYTAIL_TO_
  curlytail backup <studio> <folder>
                                  Every library of a studio written into a new folder, with manifest.json, each
                                  file's sha-256. Releases aren't in it
  curlytail restore <folder> <studio> [--overwrite]
                                  A backup written to a studio once every file matches its manifest. A library the
                                  studio has is refused, unless --overwrite; one in its trash is refused even so
                                  For both, the studio's login: CURLYTAIL_OIDC_ISSUER, _CLIENT_ID and _CLIENT_SECRET
                                  (and _OIDC_AUDIENCE), a client of its provider, or CURLYTAIL_TOKEN
                                  With roles on, a login sees only the libraries shared with it: make its client
                                  an admin (OIDC_ADMINS) to back up, import or restore every one

A file is one widget, a list of them, or a library's { "widgets": [...] }. The files named are one library, so a
widget knows a component kept in another of them.

  --kit <file>      The kit: a module exporting \`kit\`, a kit as its default, or an app's studio entry. Else the
                    studio entry the app's curlytail() plugin names, else src/kit.ts, src/kit/index.ts or src/studio.ts
  --config <file>   The app's Vite config, else the one Vite finds

The kit loads through your app's own Vite config, as the app does, so its .vue blocks and aliases work.`
