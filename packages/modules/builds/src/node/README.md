# builds/src/node

The `./node` entry: an app read where it's installed, in Node, as a studio's page reads it, for whatever builds a
library with no page open (the Curlytail AI's builds, its `eval` and its MCP server).

| File            | What it is                                                                                                                                                                                                                                                                                                                                            |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `kitFromApp.ts` | `kitFromApp(address, { cache })`: `<address>/app.json`, then its studio entry's scripts, kept in `cache` (`DEFAULT_CACHE`, the temp folder's `curlytail/apps/`, then `<id>/<version>/`) as a version's files never change, and run once a version with this process's Vue and Curlytail (`@curlytail/core/shared`); the app, or why not in a sentence |
| `index.ts`      | The entry: with it `buildsClient`, `editedApp` and `withEditedAt`, a library's apps read and its edited one moved                                                                                                                                                                                                                                     |

It's loaded from its install rather than from source because that's what the studio edits the library with: the kit
in the build that's deployed, whichever folder this runs from. Only `studio/` scripts are kept, and none whose name
climbs out of their folder.
