# @curlytail/pegboard/tour

A guided tour over the real interface. A card sits beside one element at a time, says what it is, and leads on to the
next. A step can set up what it points at first (open a panel, select something), so the tour shows the app as it's
used, not a picture of it. It's remembered as seen once it ends, and can start by itself on a first visit, once the
person is idle.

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

| Step     | Is                                                                         |
| -------- | -------------------------------------------------------------------------- |
| `target` | What the card points at: an element, a box, a ref or a getter of either    |
| `title`  | The card's heading, and its name for a screen reader                       |
| `body`   | A sentence or two under it                                                 |
| `tips`   | Short lines under the body, each with an arrow                             |
| `side`   | Which side of the target the card goes: `top`, `right`, `bottom` or `left` |
| `enter`  | Sets up what the step points at before it's shown                          |

- **`target`.** A box is anything with `getBoundingClientRect`. The target is read again each time the step's shown, so
  it can be something the step's `enter` draws. Without one, the card is in the middle of the window.
- **`side`** is `bottom` without one, and the card moves to another side when there's no room.
- **`enter`** runs every time the step's shown, going back as well as on.

| Export                                                                     | Does                                                   |
| -------------------------------------------------------------------------- | ------------------------------------------------------ |
| `useGuidedTour(steps, { storageKey, autoStart, idleFor, onStart, onEnd })` | The tour over `steps()`, as refs and functions         |
| `tourTarget(name)`                                                         | A step's `target`: the element with `data-tour="name"` |
| `<TourCard :tour finish-label ui>`                                         | The card: the step, how far through, and the buttons   |

**`useGuidedTour`.** `steps` is a function, so the steps can follow the app's state. It gives back:

- `open`, `index` (the step shown, from 0; set it to move), `current` (that step) and `reference` (what the card's
  placed against);
- `total`, `hasNext` and `hasPrev`;
- `start()`, `next()` (on the last step it ends the tour), `prev()` and `finish()`.

`start` calls `onStart` first. Once the tour ends, it's saved as seen under `storageKey` in localStorage, and `onEnd` is
called. With `autoStart`, it starts on its own if `storageKey` hasn't been seen, once the person is idle. Idle means
nothing pressed, moved, scrolled or typed for `idleFor` ms (1500 without it), and focus in no field or dialog, so it
never takes over from someone already at work.

**`tourTarget(name)`** finds its element again each time the step's shown.

**`TourCard`** shows the step's count, title, body and tips, a bar for how far through, and Skip, Back and Next. On the
last step, Next is Done, or `finish-label`. Its parts take classes through `ui`: `root`, `head`, `title`, `body`,
`tips`, `progress` and `foot`.

The element a step points at has `data-tour-active` while it's shown, and pegboard's stylesheet rings it in
`--editor-primary`. A rule of your own on `[data-tour-active]` draws it another way. Each step's element is scrolled
into the middle of the screen, smoothly, or at once for a reader who's asked for less motion.

The card is a popover that doesn't trap focus or hide the page, so what it points at can still be used. A click outside
or Escape leaves it open. It ends from its own buttons (Skip, End the tour, Done), or `finish()`. Storage that's blocked
(a private window, say) is no error. An `autoStart` tour then doesn't start, rather than starting on every visit.
