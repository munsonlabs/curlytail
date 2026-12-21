# server/src/problems

What's wrong with what a request sends, as a sentence a route answers 400 with, or nothing. Each is a plain function over
what was sent, and never throws. A request getting something wrong is the request's to hear about, not a mistake in the
code.

| File          | What it is                                                                               |
| ------------- | ---------------------------------------------------------------------------------------- |
| `values.ts`   | `isObject`, `isWebAddress`, `isSvg` and `fieldOf`, a key of a body that may be anything  |
| `fonts.ts`    | `fontsProblem`: a library's fonts as sent                                                |
| `settings.ts` | `settingsProblem`: the studio's settings                                                 |
| `icons.ts`    | `iconSetProblem`: an icon set                                                            |
| `sharing.ts`  | `sharingProblem`: who a library's shared with, someone left to publish it; `keptSharing` |
| `samples.ts`  | `samplesProblem`: a library's samples                                                    |
| `preview.ts`  | `previewFilesProblem`: a library's preview files, and `PREVIEW_FILE`, their names        |

- `isWebAddress` takes http or https, of a sensible length.
- `fontsProblem` checks that their stylesheet's address is a web one. Their faces are the store's to check.
- `settingsProblem` allows the studio's addresses (names to web addresses) and branding (short texts, SVGs under 50 KB,
  a colour), and a part under each mounted module's name, checked by that module's own `settingsProblem`. It allows
  nothing else.
- `iconSetProblem` checks a base set's name or an address with `{name}`, its own SVGs, and names mapped to names.
- `sharingProblem` allows at most 500 shares, each a who and a role, with someone left to publish the library.
  `keptSharing` puts each who in lower case, and once.
- `samplesProblem` checks a library's feeds (at most 12, each an http(s) address and a short label) and a list of
  objects.
- `previewFilesProblem` allows at most 20 files, each named for what it holds and ending in `.json`.
