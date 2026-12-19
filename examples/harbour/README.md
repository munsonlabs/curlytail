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
              Herald's app beside the page (front/curlytail/), and the harbour trust's page, another site's showing
              the Herald's widgets (embed.html)
  story-page/ harbour-story-page: a webview, one story read whole, built into the install
scripts/      its pipeline: build, pack, check against each environment's studio, deploy; and checking before a switch
```

What a widget can be (its sources, blocks, look and widgets) is in `packages/kit`: a video and a webcam's live page
each in the library's own component, `media-frame`, a notice's HTML cleaned as it's drawn, today's tides fetched by the
widget itself, and `SectionLabel`, the Herald's first kicker, retired for `Kicker` but still drawing what's published
with it; what a studio edits with,
`packages/kit/src/studio.ts`; what readers open, `apps/`. The kit's context is the bridge as it is, so the app
changes nowhere but in using the style: `app.use(heraldCurlytail, { bridge })`.

## Running it

```bash
npm run dev:harbour    # from the repo's root (vp run dev here): the studio on 5197, its API on 5198, the front page on 5322
```

In the studio, a library called **Herald** (its id `herald`, the publication the bridge names), its app
`http://localhost:5322/front/curlytail` (offered as you make it); **Apply template**, and again under **Layouts** for
the front page's; under **Webviews**, **Start** the story page; then **Publish** and **Make it live**. `http://localhost:5322/front.html`, reloaded, draws it: the
sample stories of `apps/front/public/samples/` laid out by the library's front page layout, a story tapped opening on
its story page. `?subscriber` reads as a subscriber: a locked story opens, and the layout leads with the opinion.
`http://localhost:5322/embed.html` is the harbour trust's page, with no Vue of its own, showing the Herald's tides and
webcam through the install's element.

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

## As its pipeline does it

One build goes to every environment: built once, checked, then copied to each, where only one file differs, the
install's `app.json`, naming that environment's studio. `npm run pipeline:harbour` (`scripts/`) does each step here,
uploading nothing:

```bash
npm run pipeline:harbour
ENVIRONMENTS="staging production" CURLYTAIL_STUDIO_STAGING=https://staging.studio.example.com \
  CURLYTAIL_STUDIO_PRODUCTION=https://studio.example.com npm run pipeline:harbour
```

1. **Build**: the front page, the app installed beside it, labelled with the version it goes out as (`APP_LABEL`): the
   commit's tag, what the studio shows for it and a rollback names.
2. **Pack**: its `dist/` into `examples/harbour/dist/`, with `version.txt`.
3. **Check**: each environment's studio is asked whether every library running the Herald's app still draws what's
   live and in preview with this build (`checkInstall`). One that doesn't stops the pipeline, naming the environment,
   the library, the release and what it can't draw; so does a studio that can't be asked. An environment with no
   studio named isn't checked, and says so.
4. **Deploy**: `deploy/<environment>/<version>/` for each, `dist/` with its `app.json` naming that environment's
   studio (`nameStudio`, which refuses one on this machine); one with none named gets a stand-in on `example.com`.

Before an environment switches to a version already uploaded, or rolls back to one, whatever switches it asks again,
where it's served, with that environment's studio:

```bash
CURLYTAIL_STUDIO=https://studio.example.com node scripts/activate.ts https://herald.example.com/5.2.0/front/curlytail
```

It only warns, so a rollback in a hurry is never held up; `CURLYTAIL_CHECK=block` stops instead, and
`CURLYTAIL_DEPLOY_FORCE="<why>"` lets a block through, printing why.

In a real pipeline, each step is the same with the deploy an upload: `deploy/<environment>/<version>/` copied to the
environment's bucket or site, and the switch the deploy repo's. Each environment's studio is a variable of its
deployment (`CURLYTAIL_STUDIO_<ENVIRONMENT>`), and the studio's login comes from the environment the same way
(a client of the studio's OIDC provider, `CURLYTAIL_OIDC_ISSUER`, `CURLYTAIL_CLIENT_ID`, `CURLYTAIL_CLIENT_SECRET` and
`CURLYTAIL_OIDC_AUDIENCE`, or a token, `CURLYTAIL_TOKEN`), set as the CI service's secrets, never in the repo or a command's arguments.
