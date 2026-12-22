# builds/src/node

The `./node` entry: an app read where it's installed, in Node, as a studio's page reads it. It's for whatever builds a
library with no page open (the Curlytail AI's builds, its `eval` and its MCP server).

| File            | What it is                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------- |
| `kitFromApp.ts` | `kitFromApp(address, { cache })`: the app installed at an address, or why not in a sentence |
| `index.ts`      | The entry, with `buildsClient`, `editedApp` and `withEditedAt` too                          |

- `kitFromApp.ts` keeps a version's studio scripts in `cache` (the temp folder's `curlytail/apps/<id>/<version>/`), as a
  version's files never change, and runs them once a version with this process's Vue and Curlytail.
- Only `studio/` scripts are kept, and none whose name climbs out of their folder.
- It loads from the install rather than from source, as that's what the studio edits the library with: the kit in the
  build that's deployed, whichever folder this runs from.
