# harbour-story-page

A webview: the page The Harbour Herald's app opens whole for one story. The page is this code (which story, and the
app's bridge); what it draws is the parts each library publishes for it, by name, so an editor changes the page in the
studio, under the library's **Webviews**, and makes it live with the library, with no new app.

| File                 | What it is                                                                                                               |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `index.html`, `src/` | The page (`src/README.md`): the bridge started, then the story it names drawn by the library's `header` and `body` parts |
| `vite.config.ts`     | Its own config, with a Vue plugin of its own: the front page builds it inside its dev server                             |

It's never served on its own: the front page's `curlytail()` plugin builds it into the Herald's install, at
`webviews/story-page/` beside what its kit can draw, and tells it where that install is
(`import.meta.env.CURLYTAIL_INSTALL`), where it reads `app.json` for its studio. On a phone the native side opens it at
`<install>/<version>/webviews/story-page/?library=herald&story=night-ferry`, the stories its bridge's; in a browser the
front page opens it there (`webviewPageAt`), its development bridge reading the same sample stories.

`npm test` draws its parts from a studio answered in memory.
