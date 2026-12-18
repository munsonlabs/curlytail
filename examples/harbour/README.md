# examples/harbour

A second example, laid out as a repo that was there before Curlytail: The Harbour Herald, a made-up local paper,
whose app already had a bridge to its native side, a front page and a list of stories. The stories example
(`../stories`) is Curlytail's own from the start; this one is Curlytail fitted into an app, changing as little of it
as it can.

```
packages/     what the app's pages import
  bridge/     harbour-bridge: the app's bridge to its native side, here before Curlytail, which knows nothing of it
  kit/        harbour-kit: the Herald's Curlytail kit on that bridge, its widgets, layout and samples, its studio entry
              and its story page's parts
  curlytail/  harbour-curlytail: the front page's Curlytail style, a Vue plugin making its StoryContainer and
              WidgetContainer draw with a published library
apps/         what's served
  front/      harbour-front: a stand-in for the front page, using the style, its vite.config.ts installing the
              Herald's app beside the page (front/curlytail/)
  story-page/ harbour-story-page: a webview, one story read whole, built into the install
```

What a widget can be (its sources, blocks, look and widgets) is in `packages/kit`; what a studio edits with,
`packages/kit/src/studio.ts`; what readers open, `apps/`. The kit's context is the bridge as it is, so the app
changes nowhere but in using the style: `app.use(heraldCurlytail, { bridge })`.

## Running it

```bash
npm run dev:harbour    # from the repo's root (vp run dev here): the studio on 5197, the front page on 5322
```

In the studio, a library called **Herald** (its id `herald`, the publication the bridge names), its app
`http://localhost:5322/front/curlytail` (offered as you make it); **Apply template**, and again under **Layouts** for
the front page's; under **Webviews**, **Start** the story page; then **Publish** and **Make it live**. `http://localhost:5322/front.html`, reloaded, draws it: the
sample stories of `apps/front/public/samples/` laid out by the library's front page layout, a story tapped opening on
its story page. `?subscriber` reads as a subscriber: a locked story opens, and the layout leads with the opinion.

## Built for a host

```bash
STUDIO=https://studio.example.com npm run build:harbour   # apps/front/dist/: the site, the app installed for STUDIO
npm run preview:harbour                                   # serves it on 5323, as the Herald's domain would
```

| In `apps/front/dist/`   | What it is                                                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `front.html`, `assets/` | The front page, the style and Vue bundled in                                                                        |
| `samples/`              | Its sample live domain, for trying it in a browser                                                                  |
| `front/curlytail/`      | The Herald's app installed for `STUDIO`: `app.json`, and its version's folder (the studio entry and the story page) |

Then, in that studio, a library whose app is `https://<the Herald's domain>/front/curlytail`, named for the
publication the native side gives the page, published and made live. A change to the app is a new build deployed; the
studio sees the version installed has changed, and the library's next release is checked against it.
