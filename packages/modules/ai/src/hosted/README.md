# ai/src/hosted

The AI answered by a studio's API itself, on the Claude API, with a key only the API holds (`ANTHROPIC_API_KEY`). It's
the server part's (`../server.ts`), so nothing here needs Node: a Worker runs it as Node does.

| File              | What it is                                                                                    |
| ----------------- | --------------------------------------------------------------------------------------------- |
| `routes.ts`       | `hostedRoutes(router)`: `GET /api/ai/hosted`, and each call at `/api/ai/<call>` with a key    |
| `askClaudeApi.ts` | `claudeApiAsker({ apiKey, onSpent })`: an `Ask` on the Claude API, streamed                   |
| `claudeSchema.ts` | `claudeSchema(schema)`: a schema as structured output takes it, or `undefined` when it can't  |
| `answering.ts`    | `answered(request, run)`: the answer as NDJSON progress lines, or JSON                        |
| `usage.ts`        | Each person's tokens a day by job, the daily limit checked and held, and a day's use answered |

- **The same routes.** Each call is answered by `../node/answers.ts`, as `curlytail-ai` answers it, with the same
  prompts. The studio's `askUntilItFits` checks each answer and asks again, as with any AI.
- **The model** each job is asked of is `MODELS`'s Claude one (`../node/models.ts`), whatever the machine is told. Each
  is asked with adaptive thinking at the job's effort, and the instructions, the kit last, cached.
- **The schema.** One the API can hold an answer to goes as `output_config.format`. One it can't (the widget trees
  refer to themselves) is asked for in words after the request, and the reply read as JSON.
- **A limit it can't hold** (a `pattern`, a `minimum`, an unknown `format`) is said in the part's description, so the
  model still reads it, and the studio holds the answer to it.
- **The key** is read from the API's settings for each request. It's sent only to the Claude API, never answered, and
  a failure is said in a sentence of its own, never the API's words. Those go to the log, with the status, which a
  400, 413 or 429 keeps; a refused key's 401 never reaches the studio, where it would read as the person's.
- **Use** is counted by who signed in (a script by its client), by job, every token read or written, in
  `usage/<day>.json` of the module's own folder, a change at a time. A day is UTC's.
- **An answer stopped or broken off** part way is counted too, as far as its stream said: what it wrote was paid for.
  A Worker stops what a request runs once the studio has gone, so the count and the hold's letting go are handed to
  its `waitUntil`, and run on.
- **The limit**, `AI_DAILY_LIMIT` tokens a person a day, is checked before a call asks anything: past it, a 429 says
  when it resets (`Retry-After` too).
- **Answers asked at once** can't all start under the limit. Under the same lock as the count, each holds the most one
  can write (`MAX_TOKENS`) until it's counted, in `usage/asking.json`. A hold an hour old is let go.
- **The overshoot** is an answer's prompt, which nothing holds, and one answer started under the limit: it's kept, and
  the next is refused.
- **A limit set wrong** (`0`, `500k`) is never read as none: every call is a 503 saying so, as `/api/ai/hosted` does.
  Hosted AI is turned off by taking its key away.
- **`/api/ai/usage`** answers a day's use, everyone's to an admin, else the asker's own. `/api/ai/hosted` answers
  where the asker stands today, which Settings → AI shows.
- **A site** is read with the Worker's fetch, its address held to a public name (`../site/public/named.ts`), with no
  browser, so no pictures.

## Why it streams

A widget can take a minute or more. The answer is streamed back rather than made a job the studio asks after:

- A Worker can't run a job once its request has been answered, and has nowhere to keep one but the bucket.
- A stream needs nothing kept. The Worker waits on the Claude API, which costs no CPU time, for as long as the studio
  listens. On Node it's the same request, held open.
- Every call asks for NDJSON (`aiClient.ts`). A blank line goes every 15 seconds while nothing's happened, so no proxy
  takes a quiet connection for a dead one.
- The studio stopping, or closing the page, cancels the stream, which stops the model too.

A build (`/api/ai/build`) still goes to a Curlytail AI: it runs for minutes after its request is answered.
