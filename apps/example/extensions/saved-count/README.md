# saved-count

How many stories the reader has saved, as a block, `ExampleSavedCount` (`<example-saved-count>`): one web component in
one file, `saved-count.js`, with no build and nothing of Vue. It asks for no handle: it reads the page's bridge
itself, `window.exampleBridge` (`example-bridge`'s `putOnPage`):

- **`bridge.saved`**, the ids of the stories the reader saved, for the number;
- **`bridge.on('saved', …)`**, to draw again as the app says what's saved, and what `on` answers to stop listening as
  the element leaves the page.

Before it reads the bridge it checks the bridge has what it reads (`on`, and `saved` as a set), and where there's no
bridge, or one without them, it draws nothing. On the example's pages there's always one: the feed's and the story
page's (`startBridge`), and in a studio the development bridge of the kit's studio entry.

```bash
npm run zip    # dist/saved-count.zip: drop it on a library's Extensions page
npm test       # the number, following the bridge, nothing without one, and its zip joining the kit
```

## What reaching past the kit costs

[`saved-stories`](../saved-stories) is the way to start: through Curlytail's handle, it works with any kit with the same
fields, and what it does passes the kit's guard and is heard by its analytics. This one:

- works **only in the example app**: it needs its bridge on the page, by its name and its shape;
- would act **past the paywall guard and the analytics**: it takes no action, but one it called on the bridge (a
  `toggleSave`, an `openStory`) would go straight to the app, unchecked and unheard, so it would have to see to both
  itself;
- reads **whichever bridge the page has**, an older app's as well, so it checks for what it uses rather than assuming
  the newest;
- hears only what the bridge says: the count changes as the app says what's saved, a moment after a widget's Save,
  where the kit's fields change at once.

Reach for the bridge only for what the kit doesn't give, and then add it to the kit if more than one extension needs it.
