# builds/src/node

The `./node` entry: an app read where it's installed, in Node, as a studio's page reads it. It's for whatever builds a
library with no page open (the Curlytail AI's builds, its `eval` and its MCP server).

| File            | What it is                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------- |
| `kitFromApp.ts` | `kitFromApp(address, { cache })`: the app installed at an address, or why not in a sentence |
| `index.ts`      | The entry, with `buildsClient`, `editedApp` and `withEditedAt` too                          |

**`kitFromApp.ts`** reads `<address>/app.json`, then its studio entry's scripts. It keeps them in `cache`
(`DEFAULT_CACHE`, the temp folder's `curlytail/apps/`, then `<id>/<version>/`), as a version's files never change. It
runs them once a version, with this process's Vue and Curlytail (`@curlytail/core/shared`). What it shares with the
studio's page, the version's base and the app made of its entry and `app.json`, is `../installedApp.ts`.

**`index.ts`** adds `buildsClient`, which reads a library's apps, and `editedApp` and `withEditedAt`, which give and move
the one it's edited with.

It's loaded from its install rather than from source because that's what the studio edits the library with: the kit
in the build that's deployed, whichever folder this runs from. Only `studio/` scripts are kept, and none whose name
climbs out of their folder.
