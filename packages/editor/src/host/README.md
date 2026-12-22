# editor/src/host

What a module adds to a studio, and what its pages and parts get from the studio they're drawn in. The `./host` entry
(`index.ts`) is this alone, with nothing of the editor, so a module's services import no more than they need.

| File              | What it is                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------------- |
| `defineModule.ts` | `defineModule({ name, pages, settings, parts, routes, provides, setup, plugin, … })`        |
| `host.ts`         | `provideHost(app, host)`, `useHost()` and `injectHost()`: the host's context for every part |
| `ModuleParts.vue` | `<ModuleParts place>`, every module's part at a place, each given the same props            |
| `madeOnce.ts`     | `madeOnce()`: something made once per key, the same one after                               |

**`defineModule.ts`** takes a module's studio part as the studio takes it. A key it doesn't read, or no name, throws a
`[curlytail]` sentence. Its pages, settings and parts are `() => import(…)`, loaded as they're drawn. Its `routes` are
its server part's, each with the least role it needs, for the API page and `access.canCall`.

**`host.ts`.** `../types/host.ts` says what's in the context. Outside a studio, `useHost()` throws. `injectHost()` is
for a part drawn in a studio or not (the mark), and answers nothing there.

The studio's host makes the services (`service(name)`, a module's by its name, or nothing) and the parts at each place
(`partsAt`, `fetchParts`, `partsReady`): `studio/src/host/`.

**`ModuleParts.vue`.** A part that reads what it draws first awaits it in its `setup`. That's for a page that draws its
place in a `<Suspense>` (the editors' bars, the overview's pills), to show it once it has it.

The host's context never grows a key per module. What's a module's is a service, reached by name, and always optional.
What the host asks of the modules is a key of theirs: `kitFor`, `workspaceFor`, `channelsOf` and `addressRows`.
What one module asks of another's service is a contract in `../types/services.ts`, which the provider `satisfies`.

**Access.** What the person signed in may do is the host's `access`. A control that calls one route asks by that route
(`canCall`, `whyNotCall`), its least role read from `SERVER_ROUTES` or the module's `routes`, so the studio turns off
exactly what the server would refuse. `can(role, library)` and `whyNot` ask by a role, for what isn't one route.
