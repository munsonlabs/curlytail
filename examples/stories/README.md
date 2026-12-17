# examples/stories

Your first app: a small kit for news stories, and a feed that draws what's published with it.

| Folder         | What it is                                                                                                                                      |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/kit` | `stories-kit`: the kit (its sources, its guard and themes), its widgets as JSON, and sample stories                                             |
| `apps/feed`    | `stories-feed`: publishes the kit's widgets as a library to its own `public/published/`, then draws each story with the widget its data matches |

`cd apps/feed && npm run dev` publishes, then serves the feed, its kit installed at `/curlytail/` for a library in the
studio's own `npm run dev` to name as its app, `http://localhost:5320/curlytail` (both at once: `vp run --filter studio-app --filter stories-feed --parallel --log labeled dev`, from the repo's root). Deployed, it's the `app` site
(`buildtools/deploy/sites.ts`, `curlytail-app.pages.dev`): `npm run build` installs the kit beside it at `/curlytail/`,
where the studio loads it from, and the feed reads what that studio publishes.
