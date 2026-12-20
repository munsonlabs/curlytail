<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/sdk.svg" width="176" height="176" alt="Curlytail SDK">

# @curlytail/sdk

</div>

Curlytail without a screen: the server's paths and what its routes answer with, then its client, checking a kit or a
widget, and the `curlytail` command.

It's part of the foundation: it knows the server's own paths, never a module's. Nothing in `./api`, `./server` or
`./login` imports anything at all but `@munsonlabs/tokengate`, carried in the sdk's build, so a browser, Node or a Worker runs them alike. `./client` imports only core's
`./editing`, to bring drafts up to the version this Curlytail reads, and with it Vue, core's peer.

## Entries

| Entry       | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.`         | Empty until its tickets.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `./api`     | The shapes its routes answer with (`Library`, `Image`, `Fonts`, `Snapshot`…); the server's own paths, each written once (`PATHS`; `fill(path, params)`, its parts filled in and encoded; `apiPaths`, a function each), `API_BASE`, `LIBRARIES_BASE`, `SETTINGS_PATH`, `PUBLISHED_BASE`, channels' files, a library's parts (`news.player`), samples, fonts, images, an app's page (`pageAt`), what the studio and a framed page say to each other, the roles (`ROLES`, `roleAtLeast`, `roleRefusal`), and `SERVER_ROUTES`: each route the server registers, with the least role it needs, as data. |
| `./server`  | What the server and each module's server part answer a request with: `ServerError` (the API answers its status), `bodyOf(request)` (its JSON body, a 400 in a sentence when it isn't), `libraryOf(context)` and `knownLibrary(context)`, the library a route is about or a 404 naming it.                                                                                                                                                                                                                                                                                                          |
| `./login`   | `serverHeaders()`: what a script sends a locked server, from its environment, so no secret is in a command's arguments: a token by client credentials from the studio's OIDC provider (`CURLYTAIL_OIDC_ISSUER`, `CURLYTAIL_CLIENT_ID`, `CURLYTAIL_CLIENT_SECRET`, `CURLYTAIL_OIDC_AUDIENCE`), kept until it's nearly out, or one it has (`CURLYTAIL_TOKEN`); a function the client calls, `headers: () => serverHeaders()`.                                                                                                                                                                        |
| `./client`  | `createClient({ base, headers, unauthorized })`: a studio's server as plain functions (who's signed in, its libraries, the trash, settings, and what each library keeps while it's edited), each save sent with the revision last read or saved, drafts brought up to the version this Curlytail reads, what the server refused a `ServerError` with its sentence and status; its `requests` and `revisions`, which a module's own client is built over; `fetchSamples` and `samplesFrom`, an app's samples; `fileAsBase64` and `bytesAsBase64`, a file to upload.                                 |
| `./checks`  | `describeKit(kit, { components })`, a kit as plain JSON for a model writing widgets (its blocks, sources, themes, tokens and icons, which props are icons, and the library's components), keys in a fixed order; `formatIssue(problem, { severity, prefix })`, one of the validator's problems as a line; `iconNamesFor(kit)`, `iconAdvice(widgets, { kit, iconNames })`, `nearestIcons` and `sureIcon`, an icon the kit's set hasn't got said with the names nearest it. It imports core's `./editing`.                                                                                           |
| `./command` | `run(argv, { cwd, out, err, fetch, env })`: the `curlytail` command (below) as a function, for Node; `importLibraries(from, to)`, one studio's libraries copied to another, each a client.                                                                                                                                                                                                                                                                                                                                                                                                         |

## The `curlytail` command

Run in an app's folder (`npx curlytail <command>`), it loads the app's kit through the app's own Vite config, as the
app does, so its `.vue` blocks and aliases work: `--kit`, else the studio entry its `curlytail()` plugin names, else
`src/kit.ts`, `src/kit/index.ts` or `src/studio.ts`, else, run in a kit's own package, the entry its `package.json`
exports; and `--config` for a config Vite wouldn't find.

```sh
npx curlytail describe                        # the kit as JSON: blocks, sources, themes, tokens and icons
npx curlytail samples                         # its samples, as JSON
npx curlytail validate widgets/*.json         # each problem as a line, or ok: 1 on any error
npx curlytail migrate widgets/*.json          # each brought up to the version a studio writes, and written back
```

A file is one widget, a list, or a library's `{ "widgets": [...] }`. `validate` ends with 1 only on an error: a
warning, or an icon the kit's set hasn't got (said with the names nearest it), is a widget a studio would still save.
`migrate` writes a file back only when something changed, saying what.

```sh
npx curlytail import https://old.example.com https://new.example.com
```

`import` copies every library of one studio to another, from anywhere: its drafts, layouts, look, icons and samples,
its images and fonts (uploaded again, so a widget's address of one finds it in the new studio), and each of its
webviews. A library the new studio has already is left as it is: nothing of someone's work there is written over.
Releases aren't copied, nor where each library's app is installed or what other modules keep: a release names files
the old studio published, so each library names its app in the new studio and is published again from there. Each
studio's login is its own variables, never the other's and never an argument: `CURLYTAIL_FROM_OIDC_ISSUER`,
`CURLYTAIL_FROM_CLIENT_ID` and `CURLYTAIL_FROM_CLIENT_SECRET` (and `_OIDC_AUDIENCE`), a client of that studio's
provider, or `CURLYTAIL_FROM_TOKEN`, and the same with `TO`, set in your own shell beforehand.
