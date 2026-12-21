# sdk/src/client

The `./client` entry: a studio's server as plain functions over `fetch`. Its paths are the ones the server registers
(`apiPaths`, from `PATHS`).

`createClient({ base, headers })` asks the server at `base`, the page's own by default. It sends `headers` with every
request. That's an object, or a function read afresh each time and waited for when it answers in time (a token being
renewed). From a script, it's `serverHeaders()` (`./login`). `unauthorized()`, when it's given, is told of a 401 before
it's thrown, so a page signs in again.

What the server refused comes back as a `ServerError` (`./server`'s, the one the server threw). Its sentence and its
`status` are the server's own. A 409 is someone else's save since: a sentence to show, never a crash. A request that
never got an answer is status 0.

| File                | What it is                                                                            |
| ------------------- | ------------------------------------------------------------------------------------- |
| `client.ts`         | `createClient`: the requests and revisions, and the functions over them               |
| `requests.ts`       | The kinds of request: `api`, `bytes`, `readShared`, `readPublished`, `once` and `raw` |
| `revisions.ts`      | The revision each library's drafts, look and layouts were last read or saved at       |
| `studioClient.ts`   | The studio's own: who's signed in, its libraries, who each is shared with, settings   |
| `draftingClient.ts` | What a library keeps while it's edited                                                |
| `samples.ts`        | `samplesFrom` and `fetchSamples`, an app's samples                                    |
| `upload.ts`         | `bytesAsBase64` and `fileAsBase64`, a file as the server takes an upload              |

**`requests.ts`.**

- `api` is a request answered with JSON.
- `bytes` is one answered with a file.
- `readShared` joins a read that's already on its way, rather than sending it again.
- `readPublished` reads what's published as an app does, with no login, so a server on another address answers it.
- `once` joins a change that's already on its way, so a button pressed twice makes one.
- `raw` is one read as it comes.

**`revisions.ts`.** The revision is sent back with the next save. `sawAll` takes every kind's from a snapshot restored.

**`studioClient.ts`.** `me` is who's signed in, with their role across the studio. Its libraries are listed, summed up,
made, deleted, read from the trash and brought back. `access` and `saveAccess` are who each is shared with.

**`draftingClient.ts`.** Drafts are brought up through core's format steps as they're read. It also covers layouts,
look, the template's look a library last took (`themeTemplate`), icons, samples, preview files, history, images and
fonts.

**`samples.ts`.** `samplesFrom` takes an app's list, or the first list in an object, else answers `{ error }`.
`fetchSamples` reads them from an app's API, and answers `{ error }` when it fails, never a throw.

A module's own client is made over the same `requests` and `revisions`. So it's sent with the same headers, its reads
and changes are joined as the studio's are, and a save of its own (a release rolled back) and the studio's go on from
each other's revision.
