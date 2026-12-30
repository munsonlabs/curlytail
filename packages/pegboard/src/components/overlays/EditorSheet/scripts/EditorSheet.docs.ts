import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A sheet that comes up from the bottom of the screen, over `BaseDrawer`: a handle to drag it away, its title and `#actions` in its head with a close button, its `#body` scrolling, and a `#footer`. It's how a phone shows a dialog or a panel. Not `modal`, the page behind it stays usable, and the sheet stays up while it's used: for a panel beside the work rather than in front of it. One that `expands` opens part way up, and its handle drags it up to nearly the whole screen, or back. Anything else is the drawer's own; its `content` (the drawer's content's props and listeners) joins the sheet's own.",
  props: {
    title: "The sheet's title, in its head.",
    description: 'A line under the title, saying more.',
    modal: "Whether it's in front of the page, dimming it, or beside it, the page still usable.",
    dismissible: 'Whether dragging it down, Escape or a tap outside closes it.',
    height: "How tall it is, as `60dvh`; as tall as what's in it, up to most of the screen, when left out.",
    expands: 'Opens part way up, its handle dragging it up to nearly the whole screen and back, rather than one height.',
    ui: 'Classes for the drawer’s parts, beside the sheet’s own: `overlay`, `content`, `handle`, `header`, `wrapper`, `title`, `description`, `actions`, `close`, `container`, `body`, `footer`.',
  },
  howItWorks: [
    'It’s a `BaseDrawer` (vaul’s), from the bottom, with a handle: dragging it down far enough closes it, as Escape does.',
    'One that `expands` has two snap points, the drawer’s own: 60% of the screen, where it opens, and 95%. It’s drawn the screen’s height and slid down to where it’s reached; let go, it settles at the nearest, or closes below the first.',
    'In front (`modal`), it dims the page and a tap outside closes it. Beside it, there’s no dimming, and using the page leaves it up: it cancels the drawer’s `interactOutside`.',
    '`useNarrowScreen` is whether the page is under 640px (`NARROW_BELOW`), its room as `usePageRoom` gives it, changing as the window or a pinned panel does. `EditorModal` asks it, and draws itself as a sheet with the same form and buttons, drawn once with VueUse’s `createReusableTemplate`.',
    '`useDocks` asks the same, and on a phone draws no sides: `DockSheet` shows one panel at a time, the one last opened, and the layout for a wider screen is left as it was.',
  ],
  tryIt: 'Open each sheet. Drag one down by its handle to close it.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, EditorSheet } from '@curlytail/pegboard'

const open = ref(false)
</script>

<template>
  <BaseButton label="Share" color="neutral" variant="outline" @click="open = true" />
  <EditorSheet v-model:open="open" title="Share the page" description="Anyone with the link can see it.">
    <template #body>
      <p>The link, to copy.</p>
    </template>
  </EditorSheet>
</template>`,
}
