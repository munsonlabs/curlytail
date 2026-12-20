# story-page/src

`main.ts` starts the app's bridge, then mounts `App.vue` with it and where its install is, with `page.css`, the look's
own background behind the whole page. `App.vue` is the page: the story the address names (`?story=`) of those the bridge
has (asking the bridge for more of the feed until it's found), its `header`, `body` and `aboveRelated` parts and its
`related` layout, each by name through `useWebview` (`@curlytail/releases/channels`) with the story page's kit
(`example-kit/story-page`), from the library the address asks for (`?library=`), else the bridge's publication, the
bridge as their context. `story.ts` is `relatedTo(story, stories)`, the others with a page of their own, those in its
section first. `types/` lets TypeScript read `.vue` imports and `CURLYTAIL_INSTALL`.
