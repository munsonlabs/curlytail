# example-story-page

A webview: the page the example app opens whole for one story. The page is this code (which story, which are related,
and the app's bridge); what it draws is the parts each library publishes for it, by name, so an editor changes the page
in the studio, under the library's **Webviews**, and makes it live with the library, with no new app.

| File                 | What it is                                                                                                                                                          |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.html`, `src/` | The page (`src/README.md`): the bridge started, then the story it names drawn by the library's `header` and `body`, a spot an editor fills, and the related stories |
| `vite.config.ts`     | Its own config, with a Vue plugin of its own: the feed builds it inside its dev server                                                                              |

It's never served on its own: the feed's `curlytail()` plugin builds it into the app's install, at
`webviews/story-page/` beside what its kit can draw, and tells it where that install is
(`import.meta.env.CURLYTAIL_INSTALL`), where it reads `app.json` for its studio. On a phone the native side opens it at
`<install>/<version>/webviews/story-page/?library=example&story=waterfront`, the stories its bridge's; in a browser the
feed opens it there (`webviewPageAt`), its pretend native side reading the same sample feed, a page at a time until it
has the story. Framed by the studio (a webview's overview, the editor's Page panel), it draws the drafts the studio
posts it as they're edited (`?channel=drafts`). For an app with a native bridge this is the point: iOS and Android give
it only to pages on the publisher's own domains, which a page served by the studio isn't.

`npm test` draws its parts from a studio answered in memory, and checks which stories it relates.
