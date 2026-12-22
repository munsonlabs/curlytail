# sdk/src/client

The `./client` entry: a studio's server as plain functions over `fetch`, on the paths the server registers (`apiPaths`).
For a user: [The client](https://curlytail-docs.pages.dev/sdk/features/client).

| File                | What it is                                                                                         |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| `client.ts`         | `createClient`: the requests and revisions, and the functions over them                            |
| `requests.ts`       | The kinds of request: `api`, `bytes`, `readShared`, `readPublished`, `once` and `raw`              |
| `revisions.ts`      | `RevisionTracker`: the revision each library's drafts, look and layouts were last read or saved at |
| `studioClient.ts`   | The studio's own: who's signed in, its libraries, who each is shared with, settings                |
| `draftingClient.ts` | What a library keeps while it's edited                                                             |
| `samples.ts`        | `samplesFrom` and `fetchSamples`, an app's samples                                                 |
| `upload.ts`         | `bytesAsBase64` and `fileAsBase64`, a file as the server takes an upload                           |

## Changing it

- `headers` may be a function, read afresh for each request and waited for when it answers in time (a token renewed).
  `unauthorized()` is told of a 401 before it's thrown, so a page signs in again.
- A refusal is `./server`'s `ServerError`, its sentence and `status` the server's own. A 409 is someone else's save
  since, a sentence to show, never a crash. A request that never got an answer is status 0.
- An answer that isn't JSON is a `ServerError` too, as an address that isn't a studio's API gives. An empty one is `{}`.
  `api` and the reads answer `unknown` unless they're told the answer's type.
- `readShared` joins a read already on its way, and `once` a change, so a button pressed twice makes one.
  `readPublished` sends no login, so a server on another address answers it.
- Each save sends back the revision last read or saved (`revisions.ts`). `sawAll` takes every kind's from a snapshot
  restored.
- **A module's own client is made over the same `requests` and `revisions`**, so it sends the same headers, its reads
  and changes are joined as the studio's are, and its saves and the studio's go on from each other's revision.
- `samplesFrom` and `fetchSamples` answer `{ error }`, never a throw.
