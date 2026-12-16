# editor/src/host

What a module adds to a studio, and what its pages and parts get from the studio they're drawn in. The `./host` entry
(`index.ts`) is this alone, nothing of the editor, so a module's services import no more than they need.

| File              | What it is                                                                                                                                                                                                                                                                         |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defineModule.ts` | `defineModule({ name, pages, settings, parts, routes, provides, setup, plugin })`, a module's studio part as the studio takes it: a key it doesn't read, or no name, throws a `[curlytail]` sentence. Its pages, settings and parts are `() => import(…)`, loaded as they're drawn |
| `host.ts`         | `provideHost(app, host)` and `useHost()`, the host's context for every page and part (`../types/host.ts` says what's in it); outside a studio, `useHost()` throws                                                                                                                  |
| `services.ts`     | `createServices()`: each module's `provides` added, `service(name)` one by its name or nothing, `servicesWith(name)` every one offering a function by that name                                                                                                                    |
| `moduleParts.ts`  | `moduleParts(modules)`, the host's `partsAt(place)`: every module's part at a place, each `lazy`, made once per place                                                                                                                                                              |
| `ModuleParts.vue` | `<ModuleParts place>` draws every module's part at a place, each given the same props                                                                                                                                                                                              |
| `madeOnce.ts`     | `madeOnce()`: something made once per key, the same one after                                                                                                                                                                                                                      |

The host's context never grows a key per module: what's a module's is a service, reached by name, and always optional.
