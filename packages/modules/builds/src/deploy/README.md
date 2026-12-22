# builds/src/deploy

The `./deploy` entry, run in Node before a deploy. It names one build for each environment's studio, and checks it
against what the libraries running it publish.

| File               | What it is                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------------- |
| `index.ts`         | The entry: `checkInstall`, `nameStudio` and `isLocalStudio`                                   |
| `nameStudio.ts`    | `nameStudio(folder, studio)`: the studio written into the install's `app.json`                |
| `checkInstall.ts`  | `checkInstall({ studio, address, folder, from, headers })`: the install checked by the studio |
| `installReader.ts` | `installReader({ folder, from })`: an install's files read                                    |

- `nameStudio.ts` keeps the rest of `app.json`, and refuses a studio on this machine, or none, in a sentence.
- `checkInstall.ts` asks the studio `POST /api/releases/installs/check`, the releases module's route.
