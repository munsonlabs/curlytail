# builds/src/node

The `./node` entry: an app read where it's installed, in Node, as a studio's page reads it. It's for whatever builds a
library with no page open (the Curlytail AI's builds, its `eval` and its MCP server).

| File               | What it is                                                                                     |
| ------------------ | ---------------------------------------------------------------------------------------------- |
| `loadAppInNode.ts` | `loadAppInNode(address, { cache })`: the app installed at an address, or why not in a sentence |
| `index.ts`         | The entry, with `buildsClient`, `editedApp` and `withEditedAt` too                             |

- The app it answers has its `stylesheet`'s whole address where the install has `studio/style.css`, for a widget
  drawn with its kit in a browser.
- `loadAppInNode.ts` keeps a version's studio scripts in `cache`, and runs them once a version with this process's Vue and
  Curlytail. A version's files never change, so they're fetched once a process.
- The default `cache` is a folder of this process's own, made new in the temp folder (`curlytail-apps-…`, only this
  user can open it) and removed when the process ends. Nothing already in the shared temp folder is trusted, and each
  script is written whatever's there.
- Each is under `<key>/<id>/<version>/`, the key the first 16 characters of its address's SHA-256. So an app claiming
  another's id and version never shares its scripts.
- Only `studio/` scripts are kept, and none whose name climbs out of their folder.
- It loads from the install rather than from source, as that's what the studio edits the library with: the kit in the
  build that's deployed, whichever folder this runs from.
