# front/src

`main.ts` starts the app's bridge, then mounts `App.vue` with it, using the front page's Curlytail style
(`app.use(heraldCurlytail, { bridge })`), with `front.css`, the Herald's paper or ink behind the page.

| File      | What it is                                                                                                                                                                     |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `App.vue` | The front page as the app had it: its masthead, the date and who's reading, and `<StoryContainer :stories>`, which the style it uses draws                                     |
| `open.ts` | `openStory(story)`, what the native side does with a tap, in a browser: the story page installed beside the page (`webviewPageAt`), for the publication or what a preview asks |
| `types/`  | `.vue` imports read as components                                                                                                                                              |
