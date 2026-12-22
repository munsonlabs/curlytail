# apps/example

The example app, and Curlytail's deployed demo. It's a made-up news app with:

- a bridge to its native side;
- its Curlytail kit;
- a feed that draws every kind of story in one timeline and loads more as it's read;
- the story page a story opens on;
- four kit extensions;
- its newsroom, the app's own pages for its editors, holding the studio.

Everything Curlytail does with an app is somewhere in here. "Starting small", below, is the least of it.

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
newsroom/     example-newsroom: the app's own pages for its editors, signed in, holding the whole studio under /studio/
              and the editor alone in a panel on its desk
extensions/   chart-element and chart-vue, drawn from their props; saved-stories, through Curlytail's handle, and
              saved-count, reading the page's bridge itself
scripts/      its pipeline: build, pack, check against each environment's studio, deploy; and checking before a switch
dev.ts        npm run dev:example: every dev server, signed in through the newsroom's stand-in provider
```

What a widget can be is in `packages/kit`:

- a widget for every kind of story the app has: a news story on the library's story card, a live blog, a gallery, a
  podcast, an event, a group, an edition, an embed and an advert's slot (`DfpSlot`);
- a webcam in the library's own `media-frame`, a notice whose HTML is cleaned as it's drawn, and today's tides,
  fetched by the widget itself;
- `SectionLabel`, the kit's first kicker, retired for `Kicker` but still drawing what's published with it.

The widgets' context is the bridge as it is. A tap opens or saves through it, the kit's guard asks it whether the reader
subscribes, and every view and tap goes through it to the app's analytics.

The widgets look like a timeline's by default: a sans-serif on rounded cards, light and dark (`timelineTheme`). The
kit's second look, picked in the studio's Theme panel, is paper and ink with serif headlines (`serifTheme`).

## Running it

```bash
npm run dev:example    # from the repo's root (vp run dev here): the studio on 5197, its API on 5198, the feed on 5320, the newsroom on 5330
```

Each signs in through the newsroom's stand-in provider (`http://localhost:5330/oidc`), whose page takes any email, and
the API lets in only its tokens. A setting already set, as `npm run dev:oidc` sets them, is kept (`dev.ts`).

In the docs: [Run a studio](https://curlytail-docs.pages.dev/guide/getting-started/running-a-studio). For the whole example,
in the studio:

1. **New library**, called **Example**. Its id is `example`, which the feed draws when the bridge names no publication.
   Its app is `http://localhost:5320/curlytail`, which is offered as you make it.
2. **Apply template**, then again under **Layouts** for the timeline's and the front page's.
3. Under **Webviews**, **Start** the story page.
4. **Publish**, then **Make it live**.

Reload `http://localhost:5320` and it draws the library: its name, then one timeline of the feed's stories, each drawn
by the widget its data matches. The page is laid out by the library's first layout whose rule holds (the timeline's),
and a story tapped opens on its story page.

The feed's address takes these:

| Parameter       | What it does                                                                                    |
| --------------- | ----------------------------------------------------------------------------------------------- |
| `?subscriber`   | Reads as a subscriber: a locked story opens, and the day's edition comes first after the search |
| `?view=front`   | Shows the page as the front page's grid, laid out by the front page's layout                    |
| `?devtools`     | Puts a panel over the page for being a subscriber or not, as the native side would say          |
| `?publication=` | Names another library                                                                           |
| `?preview`      | Opens it as the studio's phone does                                                             |

With `?preview`, `?library=` tries another library and `?channel=preview` tries Preview.

`http://localhost:5320/embed.html` is another team's page with no Vue of its own. It draws the tides by id, the widget a
story's data matches, and four stories laid out.

### The feed, a page at a time

The feed is served in pages. `samples/feed.json` is the first, and each page names the next as `next`, relative to
itself. The last names none.

```json
{ "stories": [{ "id": "rail-strike", "kind": "news", "headline": "…" }], "next": "feed-2.json" }
```

The bridge holds the stories as the app's native side gives them, and whether there's `more`. Near the end of the
timeline, an IntersectionObserver on an element after the last story fires, and the feed asks the bridge for more
(`loadMore()`, the message `{ type: 'more' }`). The native side reads the next page. It then tells the page every story
so far and whether there's more still (`{ type: 'stories', stories, more }`).

- Two skeleton cards stand in while a page comes.
- It asks again while the end is still near.
- At the last page it stops, saying "That's everything for now."
- A page that doesn't load says so, with Try again, rather than asking on and on.
- With no IntersectionObserver, there's a More stories button instead.

In a browser, the pretend native side reads the pages from `?live_domain=`, else from `/samples/`, the feed's own:
the kit's samples, fifteen to a page, served by the feed's dev server and written into its build (`feed/sampleFeed.ts`).

What the timeline opens with is all in the first page (the search, the lead, the day's edition, live coverage and the
catch-up strip), so nothing arrives above the reader later.

### Its extensions

There are four extensions, each zipped for a library's **Extensions** page (`extensions/README.md`). `chart-element`
and `chart-vue` draw from their props alone. `saved-stories` and `saved-count` work with the app they're drawn in.
Making one is in the docs: [Kit extensions](https://curlytail-docs.pages.dev/guide/guides/kit-extensions). Trying the
reader's two:

1. Run `npm run zip` in each, then drop the zips on the **Example** library's **Extensions** page. The reader's two are
   in Insert under **Reader**.
2. Put the reader's two in a widget the feed draws, such as the search's at the top of the timeline.
3. Save a story or two in the studio's phone, and see both follow.
4. **Publish** and **Make it live**. Reload the feed and it draws them too.

## Its newsroom

The newsroom (`newsroom/`, its README) is how an app holds the studio. It signs its editors in itself and sends the
studio its token. At `http://localhost:5330/studio/` is the whole studio, embedded. On its desk is the editor alone, on
the Example library's pull quote, saving with its own Save.

## Starting small

All of this is more than an app needs to start. The least is a kit, one widget, the app a studio edits with, and a page
that draws it. The kit, the widget and drawing it are in the docs:
[Install into an app](https://curlytail-docs.pages.dev/guide/getting-started/installing). Inside the repo, with the builds
module's plugin:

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

Then make a library called **Small** in the studio, with the page's `/curlytail` as its app, and publish it and make it
live. From there:

- the feed here adds a layout (`pickLayout` and `<Layout>`), a widget loaded only as it nears, pages of stories, and a
  context of the app's own;
- the kit adds actions, a guard and analytics;
- the story page adds a webview.

## Built for a host

The feed is the `app` site in `buildtools/deploy/sites.ts`. It's deployed to `curlytail-app.pages.dev`, built with the
live API as its `STUDIO`. By hand:

```bash
STUDIO=https://studio.example.com npx vp run example-feed#build   # feed/dist/: the site, the app installed for STUDIO
npx vp run example-feed#preview                                   # serves it on 5321
```

| In `feed/dist/`                       | What it is                                                                     |
| ------------------------------------- | ------------------------------------------------------------------------------ |
| `index.html`, `embed.html`, `assets/` | The feed and the embed page, with Vue and Curlytail bundled in                 |
| `samples/`                            | Its sample live domain: the feed in pages and the editions, dated at its build |
| `curlytail/`                          | The app installed for `STUDIO`: `app.json` and its version's folder            |

The version's folder holds the studio entry, the story page and the element.

A change to the app is a new build, deployed. The studio sees that the version installed has changed, and checks the
library's next release against it.

## As its pipeline does it

One build goes to every environment: built once, checked, then copied to each. Only one file differs between them,
the install's `app.json`, which names that environment's studio. `npm run pipeline:example` (`scripts/`) does each step
here, uploading nothing:

```bash
npm run pipeline:example
ENVIRONMENTS="staging production" CURLYTAIL_STUDIO_STAGING=https://staging.studio.example.com \
  CURLYTAIL_STUDIO_PRODUCTION=https://studio.example.com npm run pipeline:example
```

1. **Build**: the feed and the app installed beside it, labelled with the version it goes out as (`APP_LABEL`). That's
   the commit's tag, which the studio shows for it and a rollback names.
2. **Pack**: its `dist/` into `apps/example/dist/`, with `version.txt`.
3. **Check**: each environment's studio is asked whether every library running the app still draws what's live and in
   preview with this build (`checkInstall`). If one doesn't, or the studio can't be asked, the pipeline stops and says
   why. An environment with no studio named isn't checked, and the pipeline says so.
4. **Deploy**: `deploy/<environment>/<version>/` for each, the `dist/` with its `app.json` naming that environment's
   studio (`nameStudio`, which refuses a studio on this machine). An environment with no studio named gets a stand-in
   on `example.com`.

Before an environment switches to a version already uploaded, or rolls back to one, whatever switches it checks again.
It asks that environment's studio about the install where it's served:

```bash
CURLYTAIL_STUDIO=https://studio.example.com node scripts/activate.ts https://news.example.com/5.2.0/curlytail
```

It only warns, so a rollback in a hurry is never held up. `CURLYTAIL_CHECK=block` makes it stop instead, and
`CURLYTAIL_DEPLOY_FORCE="<why>"` lets a block through, printing why.

In a real pipeline each step is the same, but the deploy is an upload: `deploy/<environment>/<version>/` is copied to
the environment's bucket or site, and the switch is the deploy repo's.

- Each environment's studio is a variable of its deployment (`CURLYTAIL_STUDIO_<ENVIRONMENT>`).
- The studio's login comes from the environment too: a client of its OIDC provider (`CURLYTAIL_OIDC_ISSUER`,
  `CURLYTAIL_CLIENT_ID`, `CURLYTAIL_CLIENT_SECRET` and `CURLYTAIL_OIDC_AUDIENCE`), or `CURLYTAIL_TOKEN`.
- They're set as the CI service's secrets, never in the repo or a command's arguments.

`npx vp test` here runs the pipeline against studios and sites on this machine (`test/`). Each folder's README says
more.
