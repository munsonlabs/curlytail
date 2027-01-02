# webviews/article/src

`main.ts` starts the app's bridge, then mounts `App.vue` with it and where its install is. `page.css` puts the look's own
background behind the whole page.

`App.vue` is the page:

- It finds the story the address names (`?story=`) among those the bridge has, asking the bridge for more of the feed
  until it's found. A page that brings nothing stops it, with a Try again, as the app's page does.
- It draws the story's `header`, `body` and `aboveRelated` parts and its `related` layout, each by name through
  `useWebview` (`@curlytail/studio/channels`), with the article page's kit (`example-kit/article`) and the bridge as
  their context.
- They come from the library the address asks for (`?library=`), else the bridge's publication.

`story.ts` is `relatedTo(story, stories)`: the other stories with a article page (`hasArticle`), those in its section first.

`types/` lets TypeScript read `.vue` imports and `CURLYTAIL_INSTALL`.
