import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'What an app wraps pegboard’s parts in, once: a root (`.editor-app`) that pegboard’s reset and font reach inside and nowhere else, where every popover, menu, tooltip, dialog, drawer and toast opens; the tooltips’ shared provider; the toaster `useNotify`’s toasts show in; and what the parts inside share: their toasts and the words they say.',
  props: {
    dir: 'Which way its text runs, `ltr` or `rtl`, for everything inside it and Reka UI’s parts (their keys, a submenu’s side); the page’s `<html dir>` when it’s left out, else `ltr`.',
    toaster: 'The toaster’s own props: `position`, `duration`, `max`.',
    tooltipDelay: 'How long a pointer rests before a tooltip shows, in milliseconds.',
    labels: 'The words the parts say themselves (`useLabels`), any of them, in the app’s language: those left out are English.',
    ui: 'Classes for its parts: `root` around the page, `portals` where its parts open.',
  },
  slots: {
    default: 'The page, given `portal`: the element its parts open in once it’s drawn, for another kit’s overlays to open beside them.',
  },
  usage: `<script setup lang="ts">
import '@munsonlabs/pegboard/style.css'
import { BaseApp, BaseButton } from '@munsonlabs/pegboard'
</script>

<template>
  <BaseApp :toaster="{ position: 'bottom-end' }">
    <BaseButton label="Save" />
  </BaseApp>
</template>`,
}
