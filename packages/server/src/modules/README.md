# server/src/modules

Each module's server part mounted on the handler's router, once, as the handler's made.

| File              | What it is                                                                                                                                                                                                                                                                                                                                                                                          |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mountModules.ts` | `checkedModules`, each name lowercase letters, digits and dashes, not one the server answers itself and not two the same, or a `[curlytail]` sentence; `moduleContext`, each module's `service`s resolved once; `mountRoutes` and `mountPublished`, its routes under `/api/<name>/` and what it publishes under `/published/`, each answered with its store kept to its own folders (`moduleStore`) |
