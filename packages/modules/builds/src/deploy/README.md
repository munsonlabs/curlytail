# builds/src/deploy

The `./deploy` entry, in Node, run before a deploy: one build named for each environment's studio, and checked against
what the libraries running it publish.

| File               | What it is                                                                                                                                                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.ts`         | The entry: `checkInstall`, `nameStudio` and `isLocalStudio`                                                                                                                                                               |
| `nameStudio.ts`    | `nameStudio(folder, studio)`: the studio written into the install's `app.json`, keeping the rest; one on this machine, or none, refused in a sentence                                                                     |
| `checkInstall.ts`  | `checkInstall({ studio, address, folder, from, headers })`: the install's `app.json` and kit read, and the studio asked (`POST /api/releases/installs/check`) whether its libraries still draw what's live and in preview |
| `installReader.ts` | `installReader({ folder, from })`: an install's files read from a build on this machine (`folder`) or one already uploaded (`from`, its address)                                                                          |
