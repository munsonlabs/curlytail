# webviews/src

`studio.ts` is the `./studio` entry: the Webviews tab, the overview part, the editor's Page button and the `webviews`
service. `client.ts` is the `./client` entry: what a release takes of each webview, read with the studio's client alone.

| File or folder | What it holds                                                                               |
| -------------- | ------------------------------------------------------------------------------------------- |
| `studio.ts`    | The studio part (`defineModule`)                                                            |
| `client.ts`    | The `./client` entry                                                                        |
| `parts.ts`     | A webview's library, its drafts and parts, and what a release takes of each                 |
| `studio/`      | Its parts: the service, the page, the overview part, the Page button and the page's preview |
| `types/`       | A webview as an app declares it and as a library has it, and what a release takes of each   |

**`parts.ts`** has `webviewLibrary`, a webview's library; `savedDrafts`, its drafts as saved; `missingParts`, the parts
they lack; `keptPartsOf`, those it keeps; and `webviewParts`, what a release takes of each. A layout part counts the
widgets its slots pin among them, so a page laid out by its parts is never missing one.
