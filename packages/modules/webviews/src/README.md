# webviews/src

`studio.ts` is the `./studio` entry: the Webviews tab, the overview part, the editor's Page panel and the `webviews`
service. `client.ts` is the `./client` entry, what a release takes of each webview, read with the studio's client alone.

| File or folder | What it holds                                                                                                                                                                                        |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `studio.ts`    | The studio part (`defineModule`)                                                                                                                                                                     |
| `client.ts`    | The `./client` entry                                                                                                                                                                                 |
| `parts.ts`     | A webview's library (`webviewLibrary`), its drafts as saved (`savedDrafts`), the parts they lack (`missingParts`), those it keeps (`keptPartsOf`), and what a release takes of each (`webviewParts`) |
| `studio/`      | Its parts: the service, the page, the overview part, the Page panel and the page's preview                                                                                                           |
| `types/`       | A webview as an app declares it and as a library has it, and what a release takes of each                                                                                                            |
