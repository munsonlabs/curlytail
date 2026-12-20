# ai/src/node/building

Building a whole library with no studio page open, as the page builds one: `POST /api/build` (or a dev server's
`/api/ai/build`) answers at once with a job, and the build runs behind it, its steps kept to be asked about
(`/api/build/status`).

| File          | What it is                                                                                                                                                                                                                                               |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `builder.ts`  | `createBuilder({ studio, load, studioFor, headers, tools, log })`: a request refused in a sentence or started as a job, the last 50 kept; the library made when it's new, its app named; `buildRoutes(builder, paths)`, the two routes, a refusal a 400  |
| `build.ts`    | One build: the library's drafts, look, samples and its extensions' blocks read; the app's data; the widgets asked for and saved with the look and the samples; a layout of the site the prompt names; published to Preview, and made live, when asked    |
| `asking.ts`   | `askForWidgets` and `askForLayout`: the page's requests and checks (`./requests`), asked of the AI's own routes until they fit, each try said as a step; giving up is the build's problem, never a throw                                                 |
| `evaluate.ts` | `evaluate({ feeds, app, site, cover, tools, onScored })`: a library built for each feed as "based on their site" builds one, with the AI's settings and nothing saved, scored (`scoreLibrary`) or failed with its reason while the rest run, and a total |
| `data.ts`     | The app's data a build is for: the samples sent, else the feeds (the request's, else the library's), one down left out, else the kit's samples; `samplesToKeep`, what the library keeps of them                                                          |

Its host hands it what it can't name: `load`, the app installed at an address (`kitFromApp`, from `@curlytail/builds/node`),
and `studioFor`, the studio as a build reads it and saves to it (`BuildStudio`), made of the modules' clients. Each build
saves as the request's `login`, the `Authorization` of whoever asked the studio, else as `headers`, this machine's own.
The login goes to the studio with each request and is never kept with the job, which anyone with the AI's token can
ask about. So a build is held to that person's role in the library, as they'd be in the studio's page: one they can only
look at fails at its first save with the studio's sentence, and one they can't publish fails when it's asked to.
