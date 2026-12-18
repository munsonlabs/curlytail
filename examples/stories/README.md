# examples/stories

The stories app, all in one folder: a small kit for news stories, the feed that draws what a studio publishes with it,
and the story page it opens whole.

| Folder            | What it is                                                                                                                                                                          |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/kit`    | `stories-kit`: the kit (its sources, blocks, icons, guard and themes), its widgets and home layout as JSON, sample stories, its studio entry and its story page's kit               |
| `apps/feed`       | `stories-feed`: the feed, drawing what's live of the `stories` library from the studio its install names; its `vite.config.ts` installs the app beside it at `/curlytail/`          |
| `apps/story-page` | `stories-story-page`: a webview, the page a story opens on, drawn from the parts each library publishes for it; built into the install by the feed                                  |
| `extensions`      | Two kit extensions, blocks a library adds on its **Extensions** page with no new build of the app: `chart-element`, plain JavaScript, and `chart-vue`, Vue built as a web component |

From the repo's root, the studio (5197) and the feed (5320) together, the app installed beside the feed and rebuilt as
you save:

```bash
vp run --filter studio-app --filter stories-feed --parallel --log labeled dev
```

Then, in the studio, a library called **Stories** (its id `stories`, what the feed draws), naming the feed's install as
its app, `http://localhost:5320/curlytail`; **Apply template**, and again under **Layouts** for the home layout; under **Webviews**, **Start** the story page; then
**Publish** and **Make it live**. The feed, reloaded, draws what's live, laid out by the library's home layout, and a
story opens on its story page. `http://localhost:5320/embed.html` is a page with no Vue of its own showing the same
widgets.

Each folder's README says more.
