# ai/src

What's at the top is an entry's: `requests/` is `./requests`, what the AI is asked and its answers held to; `node/` is `./node`, the routes that answer it in Node; `server.ts` is `./server`, its part of a studio's server, safe in a Worker; `studio.ts` is `./studio`, its part of the studio's pages.

| File or folder | What it holds                                                                                                                                |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `requests/`    | The `./requests` entry, with no Vue and no Node: each request, the checks, and the one loop                                                  |
| `node/`        | The `./node` entry: each route, its prompt, the model it's asked of, and reading a website                                                   |
| `studio.ts`    | Its studio part (`defineModule`): Settings → AI, the `ai` service, and the editor's plugin; `studio/` holds them                             |
| `studio/`      | The prompt in the editor, Match a website, and connecting an AI                                                                              |
| `server.ts`    | `aiServer()`, its server part: a build at `/api/ai/build` and `/api/ai/build/status` handed on to the Curlytail AI the request names         |
| `forward.ts`   | `forwardBuild`: a build handed to the Curlytail AI it names (`ai: { url, token }`), with the caller's login, by `fetch` alone; `BUILD_PATHS` |
| `routeList.ts` | `AI_ROUTES`, a build's routes as data for the studio's API page, and `NOT_LISTED`, the Curlytail AI's own                                    |
| `calls.ts`     | `CALLS`: each of the AI's calls by the name the studio asks it by, with the path it's answered at                                            |
| `types/`       | What each kind of answer is asked for with, answers in and is held to, and the app's guide                                                   |
