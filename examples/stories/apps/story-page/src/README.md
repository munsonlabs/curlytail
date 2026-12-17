# story-page/src

`main.ts` mounts the page into `#app` with `mount.ts`, told where its install is, with `page.css`, the whole page's
background, light or dark as the device is. `App.vue` is the page: its parts, each by name through `useWebview`
(`@curlytail/releases/channels`), drawn for the story `story.ts` picks, with the context `story.ts` makes. `types/`
lets TypeScript read `.vue` imports and `CURLYTAIL_INSTALL`.
