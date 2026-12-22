import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: "The editor's own theme (not the widget's preview): light or dark, its icon the one it's in.",
  howItWorks: [
    'The theme is the page’s colour mode: `usePageScheme` is VueUse’s `useColorMode`, `dark` on `<html>`, remembered in this browser.',
    'The `dark` class changes the colours through the `--editor-*` tokens in `schemes.css`.',
    'Widgets that follow the editor read the same `usePageScheme`, `light` or `dark`.',
    'Where the app gives its `BaseApp` a `scheme`, it draws nothing: the scheme is the app’s.',
  ],
  tryIt: 'Pick light or dark from the theme button.',
  usage: `<script setup lang="ts">
import { EditorPill, ThemeButton } from '@curlytail/pegboard'
</script>

<template>
  <EditorPill>
    <ThemeButton />
  </EditorPill>
</template>`,
}
