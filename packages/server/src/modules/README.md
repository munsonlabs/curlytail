# server/src/modules

Each module's server part mounted on the handler's router, once, as the handler's made.

| File              | What it is                                                                |
| ----------------- | ------------------------------------------------------------------------- |
| `mountModules.ts` | Each module's name checked, its services resolved, and its routes mounted |
| `sharing.ts`      | `sharing`, the server's own service: the libraries a person may see       |

**`mountModules.ts`.**

- `checkedModules` checks each name is lowercase letters, digits and dashes, isn't one the server answers itself, and
  isn't two the same. Otherwise it throws a `[curlytail]` sentence.
- `moduleServices` resolves the server's `sharing` and each module's `provides` once. A module that provides `sharing`
  throws a `[curlytail]` sentence. A service is nothing when its module is left out, and `provides(own)` gives it its
  own module's store for the caller's request.
- `mountRoutes` puts a module's routes under `/api/<name>/`, and `mountPublished` what it publishes under
  `/published/`. Each is answered with the module's store, kept to its own folders (`moduleStore`), for the request's
  person.

**`sharing.ts`.** `libraries(context)` is the libraries the person a module's route answers may see, as `/api/libraries`
lists them. Each has their role in it where there are roles. A route with no one let in, under `/published/`, can't
ask: it throws.
