# sdk/src/server

The `./server` entry: what a route answers a request with, the server's and every module's server part alike. A route
throws a `ServerError` for what a request got wrong, and the handler answers its status with its sentence.

| File              | What it is                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------ |
| `serverError.ts`  | `ServerError(message, status)`: 400 unless it says, 404 for what isn't there, 409 for a clash    |
| `bodyOf.ts`       | `bodyOf(request)`: its JSON body, `{}` when it has none, a 400 in a sentence when it isn't JSON  |
| `knownLibrary.ts` | `knownLibrary(context)`, the library a route's path names                                        |
| `sandboxed.ts`    | `SANDBOXED_HEADERS`, what a file anyone uploaded is served with, so opened alone it runs nothing |
| `services.ts`     | `ServerServices`, each service's contract by its name, which `service(name)` answers with        |

`knownLibrary(context)` answers the library when the store has it, and otherwise throws a 404 naming it.

**`services.ts`.** A service is declared once, in `ServerServices`: a name not in it fails the typecheck, both where
it's asked for and where it's provided. A change to a contract fails at whichever side no longer fits it.
