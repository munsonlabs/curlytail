<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/sdk.svg" width="176" height="176" alt="Curlytail SDK">

# @curlytail/sdk

</div>

Curlytail without a screen: the server's paths and what its routes answer with, then its client, checking a kit or a
widget, and the `curlytail` command.

It's part of the foundation, so it knows the server's own paths, never a module's. Nothing in `./api`, `./server` or
`./login` imports anything at all but `@munsonlabs/tokengate`, which is carried in the sdk's build. So a browser, Node or
a Worker runs them alike. `./client` imports only core's `./editing`, to bring drafts up to the version this Curlytail
reads, and with it Vue, core's peer.

## Entries

| Entry       | What it is                                                                            |
| ----------- | ------------------------------------------------------------------------------------- |
| `.`         | Empty until its tickets.                                                              |
| `./api`     | The server's own paths and routes as data, and the shapes its routes answer with      |
| `./server`  | What the server and each module's server part answer a request with                   |
| `./login`   | `serverHeaders()`, what a script sends a locked server, read from its environment     |
| `./client`  | `createClient({ base, headers, unauthorized })`, a studio's server as plain functions |
| `./checks`  | A kit described for a model writing widgets, and a widget's problems and icons said   |
| `./command` | `run(argv, …)`, the `curlytail` command as a function, and `importLibraries`          |

**`./api`** has:

- the shapes its routes answer with (`Library`, `Image`, `Fonts`, `Snapshot`…);
- the server's own paths, each written once: `PATHS`, `fill(path, params)` (its parts filled in and encoded), and
  `apiPaths`, a function each;
- `API_BASE`, `LIBRARIES_BASE`, `SETTINGS_PATH` and `PUBLISHED_BASE`;
- channels' files, a library's parts (`news.player`), samples, fonts, images, and an app's page (`pageAt`);
- what the studio and a framed page say to each other;
- the roles: `ROLES`, `roleAtLeast` and `roleRefusal`;
- `SERVER_ROUTES`: each route the server registers, with the least role it needs, as data.

**`./server`** has `ServerError`, whose status the API answers with, and `bodyOf(request)`, a request's JSON body, or a
400 in a sentence when it isn't. `libraryOf(context)` and `knownLibrary(context)` give the library a route is about, or
a 404 naming it.

**`./login`.** `serverHeaders()` reads what to send from the environment, so no secret is in a command's arguments. It's
a token by client credentials from the studio's OIDC provider (`CURLYTAIL_OIDC_ISSUER`, `CURLYTAIL_CLIENT_ID`,
`CURLYTAIL_CLIENT_SECRET`, `CURLYTAIL_OIDC_AUDIENCE`), kept until it's nearly out. Or it's a token it has
(`CURLYTAIL_TOKEN`). It's a function the client calls: `headers: () => serverHeaders()`.

**`./client`.** `createClient` covers who's signed in, the libraries and who each is shared with, the trash, the
settings, and what each library keeps while it's edited.

- Each save is sent with the revision last read or saved.
- Drafts are brought up to the version this Curlytail reads.
- What the server refused is a `ServerError`, with its sentence and status.
- Its `requests` and `revisions` are what a module's own client is built over.
- `fetchSamples` and `samplesFrom` read an app's samples, and `fileAsBase64` and `bytesAsBase64` make a file ready to
  upload.

**`./checks`** imports core's `./editing`.

- `describeKit(kit, { components })` is a kit as plain JSON, its keys in a fixed order. It holds the kit's blocks,
  sources, themes, tokens and icons, which props are icons, and the library's components.
- `formatIssue(problem, { severity, prefix })` is one of the validator's problems as a line.
- `iconNamesFor(kit)`, `iconAdvice(widgets, { kit, iconNames })`, `nearestIcons` and `sureIcon` say an icon the kit's
  set hasn't got, with the names nearest it.

**`./command`.** `run(argv, { cwd, out, err, fetch, env })` is the `curlytail` command (below) as a function, for Node.
`importLibraries(from, to)` copies one studio's libraries to another, each studio a client.

## The `curlytail` command

Run in an app's folder (`npx curlytail <command>`), it loads the app's kit through the app's own Vite config, as the
app does, so its `.vue` blocks and aliases work. It finds the kit at, in order:

- `--kit`;
- the studio entry the app's `curlytail()` plugin names;
- `src/kit.ts`, `src/kit/index.ts` or `src/studio.ts`;
- run in a kit's own package, the entry its `package.json` exports.

`--config` names a config Vite wouldn't find.

```sh
npx curlytail describe                        # the kit as JSON: blocks, sources, themes, tokens and icons
npx curlytail samples                         # its samples, as JSON
npx curlytail validate widgets/*.json         # each problem as a line, or ok: 1 on any error
npx curlytail migrate widgets/*.json          # each brought up to the version a studio writes, and written back
```

A file is one widget, a list, or a library's `{ "widgets": [...] }`. `validate` ends with 1 only on an error. A warning,
or an icon the kit's set hasn't got (said with the names nearest it), is a widget a studio would still save. `migrate`
writes a file back only when something changed, and says what.

```sh
npx curlytail import https://old.example.com https://new.example.com
```

`import` copies every library of one studio to another, from anywhere. It copies its drafts, layouts, look, icons and
samples, and each of its webviews. Its images and fonts are uploaded again, so a widget's address of one finds it in the
new studio. A library the new studio already has is left as it is, so nothing of someone's work there is written over.

Releases aren't copied, nor where each library's app is installed, nor what other modules keep. A release names files
the old studio published, so each library names its app in the new studio and is published again from there.

Each studio's login is its own variables, never the other's, and never an argument. Set them in your own shell
beforehand:

- `CURLYTAIL_FROM_OIDC_ISSUER`, `CURLYTAIL_FROM_CLIENT_ID` and `CURLYTAIL_FROM_CLIENT_SECRET` (and
  `CURLYTAIL_FROM_OIDC_AUDIENCE`), a client of that studio's provider, or `CURLYTAIL_FROM_TOKEN`;
- the same with `TO` (`CURLYTAIL_TO_OIDC_ISSUER`, …), for the studio it's copied to.
