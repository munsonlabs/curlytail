# ai/src

What's at the top is an entry's: `requests/` is `./requests`, what the AI is asked and its answers held to; `node/` is `./node`, the routes that answer it in Node.

| File or folder | What it holds                                                                                     |
| -------------- | ------------------------------------------------------------------------------------------------- |
| `requests/`    | The `./requests` entry, with no Vue and no Node: each request, the checks, and the one loop       |
| `node/`        | The `./node` entry: each route, its prompt, the model it's asked of, and reading a website        |
| `calls.ts`     | `CALLS`: each of the AI's calls by the name the studio asks it by, with the path it's answered at |
| `types/`       | What each kind of answer is asked for with, answers in and is held to, and the app's guide        |
