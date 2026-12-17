# stories-story-page

A webview: the page the stories app opens whole for one story. The page is this code (which story, which are related,
what sharing and closing do); what it draws is the parts each library publishes for it, by name, so an editor changes
the page in the studio, under the library's **Webviews**, and makes it live with the library, with no new app.

| File                 | What it is                                                                                                                                                                                     |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.html`, `src/` | The page: `main.ts` mounts it with where its install is; `mount.ts`, `mountStoryPage(element, { install, library, app })`, into any page of an app's own                                       |
| `src/App.vue`        | `useWebview` with the story page's kit (`stories-kit/story-page`): its header and body, the spot above its related stories, and those laid out by its layout, each a part read by name         |
| `src/story.ts`       | `storyFrom`, the article its address names (`?story=`), else the first; `relatedTo`, the others in its section first; `pageContext`, the kit's bridge with sharing and closing through the app |
| `vite.config.ts`     | Its own config, with a Vue plugin of its own: the feed builds it inside its dev server                                                                                                         |

It's never served on its own: the feed's `curlytail()` plugin builds it into the stories app's install, at
`webviews/story-page/` beside what its kit can draw, and tells it where that install is
(`import.meta.env.CURLYTAIL_INSTALL`), where it reads `app.json` for its studio. So it's opened from wherever the app's
installed, `<install>/<version>/webviews/story-page/?library=stories&story=harbour`, and reads what's live of that
library's story page there (`?channel=preview`, Preview). Framed by the studio (a webview's overview, the editor's
Page panel), it draws the drafts the studio posts it as they're edited (`?channel=drafts`), and a click on Select picks
the widget it lands on. For an app with a native bridge this is the point: iOS
and Android give it only to pages on the publisher's own domains, which a page served by the studio isn't.

`npm test` draws its parts from a studio answered in memory, and checks which story it shows and which it relates.
