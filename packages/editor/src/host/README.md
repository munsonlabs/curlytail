# editor/src/host

What a module adds to a studio, and what its pages and parts get from the studio they're drawn in. The `./host` entry
(`index.ts`) is this alone, nothing of the editor, so a module's services import no more than they need.

| File              | What it is                                                                                                                                                                                                                                                                                                                                                                                    |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defineModule.ts` | `defineModule({ name, pages, settings, parts, routes, provides, setup, plugin })`, a module's studio part as the studio takes it: a key it doesn't read, or no name, throws a `[curlytail]` sentence. Its pages, settings and parts are `() => import(…)`, loaded as they're drawn; its `routes`, its server part's, each with the least role it needs, for the API page and `access.canCall` |
| `host.ts`         | `provideHost(app, host)` and `useHost()`, the host's context for every page and part (`../types/host.ts` says what's in it); outside a studio, `useHost()` throws, and `injectHost()`, for a part drawn in a studio or not (the mark), answers nothing                                                                                                                                        |
| `services.ts`     | `createServices()`: each module's `provides` added, `service(name)` one by its name or nothing, `servicesWith(name)` every one offering a function by that name                                                                                                                                                                                                                               |
| `moduleParts.ts`  | `moduleParts(modules)`, the host's `partsAt(place)`: every module's part at a place, each `lazy`, made once per place; and `partsReady(place)`, whether their code is in, fetched the first time it's asked, each part loaded then taking its stand-in's place, so a page that waits for it draws its parts in the same frame as itself                                                       |
| `ModuleParts.vue` | `<ModuleParts place>` draws every module's part at a place, each given the same props; a part that reads what it draws first awaits it in its `setup`, for a page that draws its place in a `<Suspense>` (the editors' bars, the overview's pills) to show it once it has                                                                                                                     |
| `madeOnce.ts`     | `madeOnce()`: something made once per key, the same one after                                                                                                                                                                                                                                                                                                                                 |

The host's context never grows a key per module: what's a module's is a service, reached by name, and always optional.

What the person signed in may do is the host's `access` (`../types/host.ts`'s `HostAccess`). A control that calls one
route asks by that route, as the route tables name it: ``access.whyNotCall(`PUT ${PATHS.layouts}`, library)`` is the
sentence for pegboard's `DisabledReason` (`Only an editor or a publisher can do this: you’re a viewer.`), nothing when
they can, and `canCall` the same as a yes or no. The least role is read from the route itself, in the server's table
(`SERVER_ROUTES`) or the module's `routes`, so the studio turns off exactly what the server would refuse. `can(role,
library)` and `whyNot` ask by a role, for what isn't one route.
