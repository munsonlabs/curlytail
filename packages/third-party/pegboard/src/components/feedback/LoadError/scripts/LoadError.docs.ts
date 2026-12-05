import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "Why a page has nothing to show: what's missing, or what failed, with an `icon`, a `title` and a `description` (the error's own words), as `BaseEmpty` draws them. Given a `retry`, it has a Try again button, busy while what it returns runs (a failure is the caller's to show, as a new `description`); `actions` (`BaseButton`'s props and an `onClick`: a way back, say) come after it.",
  props: {
    title: "What's wrong, in a few words: `No server`, `No library “news”`; the `loadErrorTitle` label unless said.",
    description: "Saying more: the error's message, or what may have happened.",
    icon: "Its icon: what's missing (`i-lucide-folder-x`), or what failed.",
    retry: 'Tries the load again: a Try again button runs it, busy until what it returns settles.',
    actions: "The buttons after Try again, each `BaseButton`'s props and an `onClick`: `{ label, icon, href }`.",
  },
  usage: `<script setup lang="ts">
import { LoadError } from '@munsonlabs/pegboard'

const retry = async () => console.log('Trying again')
</script>

<template>
  <LoadError title="No server" description="Is the server running?" :retry="retry" />
</template>`,
}
