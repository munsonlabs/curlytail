# ai/src/node/building

Building a whole library with no studio page open, as the page builds one. `POST /api/build` (or a dev server's
`/api/ai/build`) answers at once with a job, and the build runs behind it. Its steps are kept to be asked about
(`/api/build/status`).

| File          | What it is                                                                                                |
| ------------- | --------------------------------------------------------------------------------------------------------- |
| `builder.ts`  | `createBuilder({ studio, load, studioFor, headers, tools, log })`, which takes a request and starts a job |
| `build.ts`    | One build: read the library, ask for widgets and a layout, save them, and publish when asked              |
| `asking.ts`   | `askForWidgets` and `askForLayout`: the page's requests and checks, asked of the AI's own routes          |
| `evaluate.ts` | `evaluate({ feeds, app, site, cover, tools, onScored })`: a library built and scored for each feed        |
| `data.ts`     | The app's data a build is for; `samplesToKeep`, what the library keeps of it                              |

- A request is refused in a sentence (a 400), or started as a job. At most 3 run at once, and the last 50 are kept.
- Giving up is the build's problem, never a throw. `evaluate` scores a feed that fails with its reason while the rest
  run.
- A build is for the samples sent, else the feeds (the request's, else the library's, leaving out one that's down),
  else the kit's samples.
- A feed is read through `tools.site.publicBytes`, as a site is: only from a public address, for ten seconds at most,
  and left out when it's over 5 MB. With `onThisMachine` (the dev server's builder, `eval`) a feed here is read too.
- Its host hands it what it can't name: `load`, the app installed at an address (`loadAppInNode`), and `studioFor`, the
  studio as a build reads and saves it, made of the modules' clients.

**Who it saves as.** Each build saves as the request's `login`, the `Authorization` of whoever asked, else as
`headers`, this machine's own.

- The login is never kept with the job, which anyone with the AI's token can ask about.
- So a build is held to that person's role, as in the studio's page: a viewer's fails at its first save, and one who
  can't publish fails when asked to.
