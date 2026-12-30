import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'What an app wraps pegboard’s parts in, once: a root (`.editor-app`) that pegboard’s reset and font reach inside and nowhere else, where every popover, menu, tooltip, dialog, drawer and toast opens; the tooltips’ shared provider; the toaster `useNotify`’s toasts show in; and what the parts inside share: their toasts and the words they say.',
  props: {
    dir: 'Which way its text runs, `ltr` or `rtl`, for everything inside it and Reka UI’s parts (their keys, a submenu’s side); the page’s `<html dir>` when it’s left out, else `ltr`.',
    toaster: 'The toaster’s own props: `position`, `duration`, `max`.',
    tooltipDelay: 'How long a pointer rests before a tooltip shows, in milliseconds.',
    labels: 'The words the parts say themselves (`useLabels`), any of them, in the app’s language: those left out are English.',
    accent:
      'The app’s own colour for what’s selected and in focus, in place of pegboard’s blue (`--editor-primary`, and its faint `--editor-primary-soft`), a hex or `rgb()` colour. Each scheme draws it as it is where it reads at 4.5:1, else darker in light and lighter in dark until it does.',
    contained:
      'Kept to the element it’s mounted in, for an app inside another’s page: its root a box filling that element, what’s fixed inside placed against it, its scheme its own (on its root, not `<html>`), and shortcuts heard only while focus is inside it.',
    scheme:
      'The app’s own scheme, `light`, `dark` or `auto` (the device’s), followed as it changes, in place of one picked inside it: nothing is remembered, and `ThemeButton` and `useThemeMenu` show nothing.',
    ui: 'Classes for its parts: `root` around the page, `portals` where its parts open.',
  },
  slots: {
    default: 'The page, given `portal`: the element its parts open in once it’s drawn, for another kit’s overlays to open beside them.',
  },
  howItWorks: [
    '`contained`, its root is a size container (`container-type: size`) filling its element: a `position: fixed` part inside is placed against it, and `--editor-app-height` (`100dvh` elsewhere) is its height, `100cqh`. It takes focus (`tabindex=-1`) from a click on anything in it that doesn’t, so `useShortcuts` hears a key only while focus is inside it. `usePageScheme` puts `light` or `dark` on it, remembered apart from the page’s.',
    'Given a `scheme`, it’s on its root when `contained`, else on `<html>`, and every `usePageScheme` inside reads it.',
    'A panel pinned to a side (`usePins().hold(side, width)`, as `DevicePanel`’s pin does) takes that width at the side of the window, and the page is squeezed into the rest: its root lays the two out in a row, and the page’s box becomes what its fixed parts are placed against, as `contained` makes it. The panel opens in that side (`usePins().target(side)`), outside what’s squeezed. What sizes itself to the page (the docks, a phone’s sheets, `useFixedFrame`) reads the room left, `usePageRoom()`, so it folds as it would in a window that narrow. A `contained` app has no sides, and its room is what holds it: the window’s, or an outer `BaseApp`’s.',
    'Given an `accent`, its root sets `--editor-primary` and `--editor-primary-soft` to a `light-dark()` of the two shades, so everything inside it takes the one for the scheme it’s drawn in; a part marked with a scheme of its own inside it (`.light`, `.dark`) declares pegboard’s blue again.',
  ],
  usage: `<script setup lang="ts">
import '@curlytail/pegboard/style.css'
import { BaseApp, BaseButton } from '@curlytail/pegboard'
</script>

<template>
  <BaseApp :toaster="{ position: 'bottom-end' }">
    <BaseButton label="Save" />
  </BaseApp>
</template>`,
}
