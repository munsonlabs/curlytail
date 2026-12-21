# builds/src/deploy

The `./deploy` entry, run in Node before a deploy. It names one build for each environment's studio, and checks it
against what the libraries running it publish.

| File               | What it is                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------------- |
| `index.ts`         | The entry: `checkInstall`, `nameStudio` and `isLocalStudio`                                   |
| `nameStudio.ts`    | `nameStudio(folder, studio)`: the studio written into the install's `app.json`                |
| `checkInstall.ts`  | `checkInstall({ studio, address, folder, from, headers })`: the install checked by the studio |
| `installReader.ts` | `installReader({ folder, from })`: an install's files read                                    |

- **`nameStudio.ts`** keeps the rest of `app.json`. A studio on this machine, or none, is refused in a sentence.
- **`checkInstall.ts`** reads the install's `app.json` and kit. Then it asks the studio
  (`POST /api/releases/installs/check`) whether its libraries still draw what's live and in preview.
- **`installReader.ts`** reads from a build on this machine (`folder`), or from one already uploaded (`from`, its
  address).
