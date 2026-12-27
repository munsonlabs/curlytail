# ai/src

What's at the top is an entry's:

- `requests/` is `./requests`, what the AI is asked and what its answers are held to.
- `node/` is `./node`, the routes that answer it in Node.
- `server.ts` is `./server`, its part of a studio's server, safe in a Worker, with `hosted/`.
- `studio.ts` is `./studio`, its part of the studio's pages.

| File or folder | What it holds                                                                                  |
| -------------- | ---------------------------------------------------------------------------------------------- |
| `requests/`    | The `./requests` entry, with no Vue and no Node: each request, the checks, and the one loop    |
| `node/`        | The `./node` entry: each route, its prompt, the model it's asked of, and reading a website     |
| `studio.ts`    | Its studio part, `aiStudio({ localAi })`: Settings → AI, the `ai` service, the editor's plugin |
| `studio/`      | The prompt in the editor, the ask boxes, Match a website, and connecting an AI                 |
| `server.ts`    | Its server part: the AI answered on the Claude API with a key, and a build handed on           |
| `hosted/`      | The AI answered by the API itself on the Claude API, streamed, with a key only it holds        |
| `mcp/`         | The kit's and the studio's tools for an agent on the API's `/mcp`, one library's at a time     |
| `forward.ts`   | `forwardBuild`, which hands a build to a Curlytail AI; `BUILD_PATHS`                           |
| `routeList.ts` | `AI_ROUTES`, a build's routes as data for the studio's API page; `NOT_LISTED`                  |
| `calls.ts`     | `CALLS`: each of the AI's calls by the name the studio asks it, its path; `HOSTED_CALLS`       |
| `types/`       | What each kind of answer is asked for with, answers in and is held to, and the app's guide     |
| `site/`        | Reading a public website for a model: pictures, an outline, its CSS summed up, never private   |
| `feed/`        | What a feed of JSON items is made of, and a spread of them to show a model                     |
| `own-login/`   | Claude Code or Codex on your own login: asked, served on this machine, and read on a page      |

**`studio.ts`** is made of what's in `studio/`.

**`server.ts`** answers the AI's calls at `/api/ai/<call>` where the API holds a key (`hosted/`), and
`/api/ai/build` and `/api/ai/build/status` with `forwardBuild`.

**`forward.ts`.** `forwardBuild` hands a build to the Curlytail AI the request names (`ai: { url, token }`), with the
caller's login. It uses `fetch` alone, and sends to a public http(s) address only, following no redirect.
