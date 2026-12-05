# @curlytail/pegboard/tour

A guided tour over the real interface: a card beside one element at a time, saying what it is, with the way on. A step
can set up what it points at first (open a panel, select something), so the tour shows the app as it's used, not a
picture of it. It's remembered as seen once it ends, and can start by itself on a first visit, once the person is idle.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton } from '@curlytail/pegboard'
import { TourCard, tourTarget, useGuidedTour } from '@curlytail/pegboard/tour'

const historyOpen = ref(false)

const tour = useGuidedTour(
  () => [
    { title: 'Welcome', body: 'A quick look round the editor, in four steps.' },
    { target: tourTarget('publish'), title: 'Publishing', body: 'Readers see your changes as soon as you publish.' },
    {
      target: tourTarget('history'),
      title: 'History',
      body: 'Every version you’ve published, newest first.',
      tips: ['Click one to see it.', 'Restoring one publishes it again.'],
      side: 'left',
      enter: () => (historyOpen.value = true),
    },
    { target: tourTarget('tour'), title: 'Again any time', body: 'This button starts the tour.' },
  ],
  { storageKey: 'my-editor:tour', autoStart: true, onEnd: () => (historyOpen.value = false) },
)
</script>

<template>
  <header class="toolbar">
    <BaseButton label="Publish" data-tour="publish" />
    <BaseButton label="History" icon="i-lucide-history" color="neutral" variant="outline" @click="historyOpen = !historyOpen" />
    <BaseButton label="Take the tour" icon="i-lucide-sparkles" color="neutral" variant="ghost" data-tour="tour" @click="tour.start" />
  </header>
  <aside v-if="historyOpen" class="history" data-tour="history">Versions</aside>
  <TourCard :tour="tour" finish-label="Got it" />
</template>

<style scoped>
.toolbar {
  display: flex;
  gap: 0.5rem;
  padding: 1rem;
}
.history {
  position: fixed;
  inset-block: 0;
  inset-inline-end: 0;
  width: 16rem;
  padding: 1rem;
  border-inline-start: 1px solid var(--editor-border);
  background: var(--editor-surface);
}
</style>
```

It goes inside the app's `BaseApp`, as every part does. The card's words (`Tour · 1 of 4`, Skip, Back, Next, Done,
End the tour) are `BaseApp`'s labels `tourCardProgress`, `skip`, `back`, `next`, `done` and `tourCardEnd`, changed
through `<BaseApp :labels>`.

A step is `{ target?, title, body, tips?, side?, enter? }`:

| Step     | Is                                                                                                                                                                                                                                                   |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `target` | What the card points at: an element, a box (`{ getBoundingClientRect }`), a ref or a getter of either. Read again each time the step's shown, so it can be something the step's `enter` draws. Without one, the card is in the middle of the window. |
| `title`  | The card's heading, and its name for a screen reader.                                                                                                                                                                                                |
| `body`   | A sentence or two under it.                                                                                                                                                                                                                          |
| `tips`   | Short lines under the body, each with an arrow.                                                                                                                                                                                                      |
| `side`   | Which side of the target the card goes (`top`, `right`, `bottom` or `left`; `bottom` without one), moved to another when there's no room.                                                                                                            |
| `enter`  | Sets up what the step points at before it's shown: run every time the step's shown, going back as well as on.                                                                                                                                        |

| Export                                                                     | Does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `useGuidedTour(steps, { storageKey, autoStart, idleFor, onStart, onEnd })` | The tour, over `steps()` (a function, so the steps can follow the app's state). Its answer, as refs and functions: `open`, `index` (the step shown, from 0; set it to move), `current` (that step), `reference` (what the card's placed against), `total`, `hasNext`, `hasPrev`, `start()`, `next()` (the last step's `next` ends it), `prev()`, `goTo(index)` and `finish()`. Once it ends it's saved as seen under `storageKey` in localStorage, and `onEnd` is called; `start` calls `onStart` first. With `autoStart`, it starts on its own if `storageKey` hasn't been seen, once the person is idle: nothing pressed, moved, scrolled or typed for `idleFor` ms (1500 without it), and focus in no field or dialog, so it never takes over from someone already at work. |
| `tourTarget(name)`                                                         | A step's `target` that finds the element with `data-tour="name"`, again each time the step's shown.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `<TourCard :tour finish-label ui>`                                         | The card: the step's count, title, body and tips, a bar for how far through, and Skip, Back and Next (Done, or `finish-label`, on the last step). Its parts take classes through `ui` (`root`, `head`, `title`, `body`, `tips`, `progress`, `foot`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

The element a step points at has `data-tour-active` while it's shown, which pegboard's stylesheet rings in
`--editor-primary`; a rule of your own on `[data-tour-active]` draws it another way. Each step's element is scrolled
into the middle of the screen: smoothly, or at once for a reader who's asked for less motion.

The card is a popover that doesn't trap focus or hide the page: what it points at can still be used, and a click
outside or Escape leaves it open. It ends from its own buttons (Skip, End the tour, Done), or `finish()`. Storage that's
blocked (a private window, say) is no error: an `autoStart` tour then doesn't start, rather than starting on every
visit.
