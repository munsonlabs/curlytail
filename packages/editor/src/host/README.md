# editor/src/host

What a module adds to a studio, and what its pages and parts get from the studio they're drawn in. The `./host` entry
(`index.ts`) is this alone, with nothing of the editor, so a module's services import no more than they need.

| File              | What it is                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------------- |
| `defineModule.ts` | `defineModule({ name, pages, settings, parts, routes, provides, setup, plugin })`           |
| `host.ts`         | `provideHost(app, host)`, `useHost()` and `injectHost()`: the host's context for every part |
| `services.ts`     | `createServices()`: each module's `provides`, found by name                                 |
| `moduleParts.ts`  | `moduleParts(modules)`, the host's `partsAt(place)` and `partsReady(place)`                 |
| `ModuleParts.vue` | `<ModuleParts place>`, every module's part at a place, each given the same props            |
| `madeOnce.ts`     | `madeOnce()`: something made once per key, the same one after                               |

**`defineModule.ts`** takes a module's studio part as the studio takes it. A key it doesn't read, or no name, throws a
`[curlytail]` sentence. Its pages, settings and parts are `() => import(…)`, loaded as they're drawn. Its `routes` are
its server part's, each with the least role it needs, for the API page and `access.canCall`.

**`host.ts`.** `../types/host.ts` says what's in the context. Outside a studio, `useHost()` throws. `injectHost()` is
for a part drawn in a studio or not (the mark), and answers nothing there.

**`services.ts`.** `service(name)` is one module's service by its name, or nothing. `servicesWith(name)` is every one
offering a function by that name.

**`moduleParts.ts`.** `partsAt(place)` is every module's part at a place, each `lazy`, made once per place.
`partsReady(place)` says whether their code is in, fetching it the first time it's asked. Each part loaded then takes
its stand-in's place, so a page that waits for it draws its parts in the same frame as itself.

**`ModuleParts.vue`.** A part that reads what it draws first awaits it in its `setup`. That's for a page that draws its
place in a `<Suspense>` (the editors' bars, the overview's pills), to show it once it has it.

The host's context never grows a key per module. What's a module's is a service, reached by name, and always optional.

**Access.** What the person signed in may do is the host's `access` (`../types/host.ts`'s `HostAccess`).

- A control that calls one route asks by that route, as the route tables name it.
  ``access.whyNotCall(`PUT ${PATHS.layouts}`, library)`` is the sentence for pegboard's `DisabledReason`
  (`Only an editor or a publisher can do this: you’re a viewer.`), or nothing when they can. `canCall` is the same as a
  yes or no.
- The least role is read from the route itself, in the server's table (`SERVER_ROUTES`) or the module's `routes`. So
  the studio turns off exactly what the server would refuse.
- `can(role, library)` and `whyNot` ask by a role, for what isn't one route.
