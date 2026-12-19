# sdk/src/client

The `./client` entry: a studio's server as plain functions over `fetch`, its paths the ones the server registers
(`apiPaths`, from `PATHS`). `createClient({ base, headers })` asks the server at `base` (the page's own by default),
sending `headers` with every request: an object, or a function read afresh each time, waited for when it answers in
time (a token being renewed); from a script, `serverHeaders()` (`./login`). `unauthorized()`, when it's given, is told
of a 401 before it's thrown, so a page signs in again.

What the server refused comes back as a `ServerError` (`./server`'s, the one the server threw), its sentence the
server's own and its `status` the server's: a 409 is someone else's save since, a sentence to show, never a crash. One
that never answered is status 0.

| File                | What it is                                                                                                                                                                                                                                                                                                      |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `client.ts`         | `createClient`: the requests and revisions, and the functions over them                                                                                                                                                                                                                                         |
| `requests.ts`       | `api`, a request answered with JSON; `bytes`, one answered with a file; `readShared`, a read on its way joined rather than sent again; `readPublished`, what's published read as an app does, with no login; `once`, a change on its way joined (a button pressed twice makes one); `raw`, one read as it comes |
| `revisions.ts`      | The revision each library's drafts, look and layouts were last read or saved at, sent back with the next save; `sawAll`, every kind's from a snapshot restored                                                                                                                                                  |
| `studioClient.ts`   | The studio's own: its libraries (listed, summed up, made, deleted, the trash, brought back) and settings                                                                                                                                                                                                        |
| `draftingClient.ts` | What a library keeps while it's edited: drafts brought up through core's format steps as they're read, layouts, look, icons, samples, preview files, history, images and fonts                                                                                                                                  |
| `samples.ts`        | `samplesFrom`, an app's list, or the first list in an object, else `{ error }`; `fetchSamples`, them from an app's API, an `{ error }` when it fails, never a throw                                                                                                                                             |
| `upload.ts`         | `bytesAsBase64` and `fileAsBase64`, a file as the server takes an upload                                                                                                                                                                                                                                        |

A module's own client is made over the same `requests` and `revisions`, so it's sent with the same headers, its reads
and changes joined as the studio's are, and a save of its own (a release rolled back) and the studio's go on from each
other's revision.
