# studio-app/test/loop

The whole loop, the way a person runs it, in a real Chromium. It catches what no package's own tests can, as each
stands in for the others. `npm run test:loop` runs it, in `vp run verify` and in a CI job of its own.

| File                | What it is                                                                  |
| ------------------- | --------------------------------------------------------------------------- |
| `wholeLoop.spec.ts` | The loop, a step at a time, a failed step named in a sentence               |
| `devServers.ts`     | `startLoop()`: the example's feed's, the API's and the studio's dev servers |

**`wholeLoop.spec.ts`** goes through these steps:

1. The feed installs its kit.
2. The editor's tour is marked seen, so it never starts mid-edit.
3. A library made in the studio names the feed's address as its app in New library, as a person would. It's started
   with the template of the app read there.
4. A pull quote's Follow is relabelled in the editor and saved.
5. The library starts its story page (Webviews).
6. Publish in the editor makes release 1 and puts it on Preview. Make it live, on its toast, points Live at it:
   `/published/example/index.json`.
7. The feed reads its install's `app.json`, then draws the edit from the studio it names.
8. Scrolled to its end, the feed loads each next page of its feed until the last.
9. A story tapped opens on the story page installed beside it, its parts read from the studio.

**`devServers.ts`.** `startLoop()` runs each dev server by its own `vite.config.ts`, on a free port, as they're deployed
apart.

- The API keeps its files in a folder the test makes (`STUDIO_DATA`), and answers the studio's address
  (`STUDIO_ORIGINS`).
- The studio calls it (`STUDIO_API`, which its dev server answers `/studio.json` with). It has no app built in: a
  library names the feed's.
- The feed's install names the API (`STUDIO`), so the feed reads what it publishes.
- Each has its own Vite cache in that folder, so a dev server already running on the same app keeps its own. The feed's
  install, in its `node_modules/.curlytail/`, is the one thing they share, built the same.
- `close()` stops them all and removes the folder.
