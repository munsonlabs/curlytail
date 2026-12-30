# example-story-page

A webview: the page the example app opens whole for one story. The page is this code: which story, which are related,
and the app's bridge. What it draws is the parts each library publishes for it, by name. So an editor changes the page
in the studio, under the library's **Webviews**, and makes it live with the library, with no new app.

| File                 | What it is                                                          |
| -------------------- | ------------------------------------------------------------------- |
| `index.html`, `src/` | The page (`src/README.md`): one story, drawn by the library's parts |
| `vite.config.ts`     | Its own config, with a Vue plugin of its own                        |

The page starts the bridge, then draws the story it names with the library's `header` and `body`, a spot an editor
fills, and the related stories. The example app builds it inside its dev server, with its `vite.config.ts`.

It's never served on its own. The example app's `curlytail()` plugin builds it into the app's install, at
`webviews/story-page/`, beside what its kit can draw. The plugin tells it where that install is
(`import.meta.env.CURLYTAIL_INSTALL`), and it reads `app.json` there for its studio.

- **On a phone**, the native side opens it at `<install>/<version>/webviews/story-page/?library=example&story=waterfront`,
  with its bridge's stories.
- **In a browser**, the app's page opens it there (`webviewPageAt`). Its pretend native side reads the same sample feed, a page
  at a time, until it has the story.
- **Framed by the studio** (a webview's overview, or the editor's Page pop-out), it draws the drafts the studio posts it
  as they're edited (`?channel=drafts`).

For an app with a native bridge, this is the point. iOS and Android give the bridge only to pages on the publisher's
own domains, and a page served by the studio isn't on one.

`npm test` draws its parts from a studio answered in memory, and checks which stories it relates.
