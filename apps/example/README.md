# apps/example

The example app, and Curlytail's deployed demo: a made-up news app with a bridge to its native side, its Curlytail kit,
a feed drawing every kind of story in one timeline that loads more as it's read, the story page a story opens on, and
four kit extensions. Everything Curlytail does with an app is somewhere in here; "Starting small", below, is the least
of it.

```
packages/
  bridge/     example-bridge: the app's bridge to its native side, both ways, and a pretend native side for a browser;
              it knows nothing of Curlytail
  kit/        example-kit: the kit on that bridge (its sources, blocks, look, paywall and analytics), its widgets,
              components and layouts as JSON, samples of every kind of story, its studio entry and its story page's kit
feed/         example-feed: the feed, one timeline of the bridge's stories, the next page fetched as the reader nears the
              end; its vite.config.ts installs the app beside it at /curlytail/, and embed.html draws widgets on a page
              with no Vue of its own
story-page/   example-story-page: a webview, one story read whole, built into the install by the feed
extensions/   chart-element and chart-vue, drawn from their props; saved-stories, through Curlytail's handle, and
              saved-count, reading the page's bridge itself
scripts/      its pipeline: build, pack, check against each environment's studio, deploy; and checking before a switch
```

What a widget can be is in `packages/kit`: a widget for every kind of story the app has, from a news story on the
library's story card to a live blog, a gallery, a podcast, an event, a group, an edition, an embed and an advert's slot
(`DfpSlot`), a webcam in the library's own `media-frame`, a notice's HTML cleaned as it's drawn, today's tides fetched
by the widget itself, and `SectionLabel`, the kit's first kicker, retired for `Kicker` but still drawing what's
published with it. The widgets' context is the bridge as it is: a tap opens or saves through it, the kit's guard asks it
whether the reader subscribes, and every view and tap goes to the app's analytics through it.

The widgets look like a timeline's by default, a sans-serif on rounded cards, light and dark (`timelineTheme`); a serif
look, paper and ink with serif headlines (`serifTheme`), is the kit's second, picked in the studio's Theme panel.

## Running it

```bash
npm run dev:example    # from the repo's root (vp run dev here): the studio on 5197, its API on 5198, the feed on 5320
```

In the studio, **New library** called **Example** (its id `example`, what the feed draws when the bridge names no
publication), its app `http://localhost:5320/curlytail` (offered as you make it); **Apply template**, and again under
**Layouts** for the timeline's and the front page's; under **Webviews**, **Start** the story page; then **Publish** and
**Make it live**. `http://localhost:5320`, reloaded, draws it: a header with the library's name, then one timeline of
the feed's stories, each drawn by the widget its data matches, laid out by the library's first layout whose rule holds
(the timeline, as the bridge shows the page as one), a story tapped opening on its story page.

`?subscriber` reads as a subscriber: a locked story opens, and the day's edition comes first after the search. `?view=front`
shows the page as the front page's grid, laid out by the front page's layout; `?devtools` puts a panel over it for
being a subscriber or not, as the native side would say; `?publication=` names another library. Opened with
`?preview` (the studio's phone does), `?library=` and `?channel=preview` try another library or Preview.
`http://localhost:5320/embed.html` is another team's page, with no Vue of its own, drawing the tides by id, the widget a
story's data matches, and four stories laid out.

### The feed, a page at a time

The feed is served in pages: `samples/feed.json` is the first, and each page names the next, relative to itself, as
`next`; the last names none.

```json
{ "stories": [{ "id": "rail-strike", "kind": "news", "headline": "…" }], "next": "feed-2.json" }
```

The bridge holds the stories, as the app's native side gives them, and whether there's `more`. Near the end of the
timeline (an IntersectionObserver on an element after its last story), the feed asks the bridge for more
(`loadMore()`, the message `{ type: 'more' }`); the native side reads the next page and tells the page every story so
far and whether there's more still (`{ type: 'stories', stories, more }`). Two skeleton cards stand in while a page
comes, it asks again while the end is still near, and at the last page it stops: "That's everything for now." A page
that doesn't load says so, with Try again, rather than asking on and on; with no IntersectionObserver there's a More
stories button instead.

In a browser the pretend native side reads the pages from `?live_domain=` (else `/samples/`, the feed's own): the
kit's samples, fifteen to a page, served by the feed's dev server and written into its build (`feed/sampleFeed.ts`).
What the timeline opens with (the search, the lead, the day's edition, live coverage, the catch-up strip) is all in the
first page, so nothing arrives above the reader later.

### Its extensions

Four extensions, each zipped for a library's **Extensions** page (`extensions/README.md`): `chart-element` and
`chart-vue` draw from their props alone; `saved-stories` and `saved-count` work with the app they're drawn in.
`npm run zip` in each, then drop the zips on the **Example** library's **Extensions** page: the reader's two are in
Insert under **Reader**. Put the reader's two in a widget the feed draws (the search's, say, at
the top of the timeline), save a story or two in the studio's phone and see both follow; **Publish** and **Make it
live**, and the feed, reloaded, draws them too.

## Starting small

All of this is more than an app needs to start. The least is a kit, one widget, the app a studio edits with, and a page
that draws it:

```ts
// kit.ts: what a widget can read
import { createKit, defineSource } from '@curlytail/core'
import { computed } from 'vue'

export interface Story {
  id: string
  headline: string
}

const storySource = defineSource<Story>({
  id: 'story',
  label: 'Story',
  fields: { headline: { type: 'string', description: 'Headline' } },
  setup: ({ data }) => ({ headline: computed(() => data.value.headline) }),
})

export const kit = createKit({ id: 'small', sources: [storySource] })
```

```json
{
  "version": 2,
  "id": "headline-card",
  "name": "Headline card",
  "root": { "id": "card", "type": "Card", "children": [{ "id": "title", "type": "Text", "bind": { "text": "story.headline" } }] }
}
```

```ts
// studio.ts: what a studio edits the app's libraries with
import { defineApp } from '@curlytail/builds/app'
import type { Definition } from '@curlytail/core'
import { kit } from './kit'
import headlineCard from './headline-card.json'

export default defineApp({ id: 'small', name: 'Small', kit, samples: [{ id: 'one', headline: 'Hello' }], widgets: [headlineCard as Definition] })
```

```ts
// vite.config.ts: the app installed beside the page, at /curlytail/, for a studio to load
import vue from '@vitejs/plugin-vue'
import { curlytail } from '@curlytail/builds/vite'

export default { plugins: [vue(), curlytail({ id: 'small', entry: 'src/studio.ts', devStudio: 'http://localhost:5198' })] }
```

```vue
<!-- App.vue: one story, drawn by the library's widget for it, live from the studio the install names -->
<script setup lang="ts">
import { Widget } from '@curlytail/core'
import { useInstalledLibrary } from '@curlytail/releases/channels'
import { kit } from './kit'

const story = { id: 'one', headline: 'Hello' }
const { kit: drawing, definitions, loadFor } = useInstalledLibrary(kit, { install: 'curlytail/', fallback: 'small' })
void loadFor(story)
</script>

<template>
  <Widget :kit="drawing" :definitions="definitions" :data="story" />
</template>
```

Then a library called **Small** in the studio, its app the page's `/curlytail`, published and made live. From there,
the feed here adds a layout (`pickLayout` and `<Layout>`), a widget loaded only as it nears, pages of stories, and a
context of the app's own; the kit adds actions, a guard and analytics; the story page, a webview.

## Built for a host

The feed is the `app` site in `buildtools/deploy/sites.ts`, deployed to `curlytail-app.pages.dev`, built with the live
API as its `STUDIO`. By hand:

```bash
STUDIO=https://studio.example.com npx vp run example-feed#build   # feed/dist/: the site, the app installed for STUDIO
npx vp run example-feed#preview                                   # serves it on 5321
```

| In `feed/dist/`                       | What it is                                                                                                              |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `index.html`, `embed.html`, `assets/` | The feed and the embed page, Vue and Curlytail bundled in                                                               |
| `samples/`                            | Its sample live domain: the feed in pages and the editions, dated from when it was built                                |
| `curlytail/`                          | The app installed for `STUDIO`: `app.json`, and its version's folder (the studio entry, the story page and the element) |

A change to the app is a new build deployed; the studio sees the version installed has changed, and the library's
next release is checked against it.

## As its pipeline does it

One build goes to every environment: built once, checked, then copied to each, where only one file differs, the
install's `app.json`, naming that environment's studio. `npm run pipeline:example` (`scripts/`) does each step here,
uploading nothing:

```bash
npm run pipeline:example
ENVIRONMENTS="staging production" CURLYTAIL_STUDIO_STAGING=https://staging.studio.example.com \
  CURLYTAIL_STUDIO_PRODUCTION=https://studio.example.com npm run pipeline:example
```

1. **Build**: the feed, the app installed beside it, labelled with the version it goes out as (`APP_LABEL`): the
   commit's tag, what the studio shows for it and a rollback names.
2. **Pack**: its `dist/` into `apps/example/dist/`, with `version.txt`.
3. **Check**: each environment's studio is asked whether every library running the app still draws what's live and in
   preview with this build (`checkInstall`). One that doesn't stops the pipeline, naming the environment, the library,
   the release and what it can't draw; so does a studio that can't be asked. An environment with no studio named isn't
   checked, and says so.
4. **Deploy**: `deploy/<environment>/<version>/` for each, `dist/` with its `app.json` naming that environment's
   studio (`nameStudio`, which refuses one on this machine); one with none named gets a stand-in on `example.com`.

Before an environment switches to a version already uploaded, or rolls back to one, whatever switches it asks again,
where it's served, with that environment's studio:

```bash
CURLYTAIL_STUDIO=https://studio.example.com node scripts/activate.ts https://news.example.com/5.2.0/curlytail
```

It only warns, so a rollback in a hurry is never held up; `CURLYTAIL_CHECK=block` stops instead, and
`CURLYTAIL_DEPLOY_FORCE="<why>"` lets a block through, printing why.

In a real pipeline, each step is the same with the deploy an upload: `deploy/<environment>/<version>/` copied to the
environment's bucket or site, and the switch the deploy repo's. Each environment's studio is a variable of its
deployment (`CURLYTAIL_STUDIO_<ENVIRONMENT>`), and the studio's login comes from the environment the same way (a client
of the studio's OIDC provider, `CURLYTAIL_OIDC_ISSUER`, `CURLYTAIL_CLIENT_ID`, `CURLYTAIL_CLIENT_SECRET` and
`CURLYTAIL_OIDC_AUDIENCE`, or a token, `CURLYTAIL_TOKEN`), set as the CI service's secrets, never in the repo or a
command's arguments.

`npx vp test` here runs the pipeline against studios and sites on this machine (`test/`); each folder's README says
more.
