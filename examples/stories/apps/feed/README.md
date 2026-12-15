# stories-feed

A news feed that draws its stories with a published Curlytail library, loading a widget only when a story needs it.

| File                    | What it is                                                                                                                                                                                                                                                                                                  |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `publish.ts`            | The publisher: checks every widget of `stories-kit` against the kit, refusing to publish if one has an error, then writes `createPublication`'s files to `public/published/` (which Vite serves at `/published/`), the index last. `public/published/` is made, not written, so `.gitignore` leaves it out. |
| `publishThroughVite.ts` | Runs `publish.ts` through Vite, as the kit holds Curlytail's `.vue` blocks, which Node can't import: `npm run publish-library`.                                                                                                                                                                             |
| `index.html`, `src/`    | The page: one `<Widget>` per sample story, drawn with what the library loader has loaded for it.                                                                                                                                                                                                            |

## Running it

```bash
npm run dev               # publishes, then serves the feed on 5320
npm run publish-library   # publishes again: reload, and a widget whose JSON changed draws as it is now
npm test                  # the feed in happy-dom, its library served from memory
```

Open the network tab and reload: `index.json`, then one file for each kind of story on the page, and none for the
video, which no widget matches. Edit a widget's JSON in `stories-kit`, publish again, and only that widget's file has a
new name.
