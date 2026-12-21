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

**`builder.ts`.** A request is refused in a sentence, or started as a job, and the last 50 jobs are kept. When the
library is new, it's made, with its app named. `buildRoutes(builder, paths)` makes the two routes, and a refusal is a 400.

**`build.ts`.** One build, in order:

- reads the library's drafts, look, samples and its extensions' blocks, and the app's data;
- asks for the widgets, and saves them with the look and the samples;
- asks for a layout of the site the prompt names;
- publishes to Preview, and makes it live, when asked.

**`asking.ts`.** The requests and checks are `./requests`'s, asked until they fit, and each try is said as a step.
Giving up is the build's problem, never a throw.

**`evaluate.ts`** builds a library for each feed as "based on their site" builds one, with the AI's settings, saving
nothing. Each is scored (`scoreLibrary`), or failed with its reason while the rest run, and there's a total.

**`data.ts`.** A build is for the samples sent. Else it's for the feeds (the request's, else the library's), leaving out
one that's down. Else it's for the kit's samples.

Its host hands it what it can't name:

- `load`, the app installed at an address (`kitFromApp`, from `@curlytail/builds/node`);
- `studioFor`, the studio as a build reads it and saves to it (`BuildStudio`), made of the modules' clients.

Each build saves as the request's `login`: the `Authorization` of whoever asked the studio. Else it saves as `headers`,
this machine's own.

- The login goes to the studio with each request and is never kept with the job, which anyone with the AI's token can
  ask about.
- So a build is held to that person's role in the library, as they'd be in the studio's page. If they can only look at
  it, the build fails at its first save with the studio's sentence. If they can't publish, it fails when it's asked to.
