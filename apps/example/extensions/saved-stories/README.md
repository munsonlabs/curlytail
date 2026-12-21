# saved-stories

The reader's saved stories as a block, `ExampleSavedStories` (`<example-saved-stories>`). It's one web component in
one file, `saved-stories.js`, with no build and nothing of Vue. Its block asks for Curlytail's handle (`handle: true`),
which is set on the element as its `curlytail` property. Through it, the element:

- **subscribes to `app.savedStories`**, the kit's field for the stories the reader saved. Each has its `id`,
  `headline`, `section` and `image`. The list draws again as the reader saves and unsaves anywhere in the app.
- **runs `actions.unsave`** for a row's Unsave, with the story's id, as a tap in a widget runs it. It passes the kit's
  paywall guard and is heard by its analytics, as the bridge's `story-tapped`.

It knows nothing of the bridge. The handle reads what the kit's sources read, by the paths a widget binds. Its heading
(`heading`) is a prop an editor sets. What it shows of a story goes in as text, never as HTML.

```bash
npm run zip    # dist/saved-stories.zip: drop it on a library's Extensions page
npm test       # its rows, drawn again as stories are saved and unsaved, Unsave through the kit, and its zip joining the kit
```

Going through the handle is the way to start. It works with any kit that has these fields, and what it does is the
kit's to allow and hear. [`saved-count`](../saved-count) reads the page's bridge itself instead, and says what that
costs.
