<script setup lang="ts">
import { Layout } from '@curlytail/core/layout'
import { injectWebview } from './webview'

defineProps<{ name: string; items: readonly unknown[] }>()
const webview = injectWebview()
</script>

<template>
  <Layout
    v-if="webview.layout(name)"
    :layout="webview.layout(name)!"
    :items="items"
    :library="webview.library.value"
    :context="webview.context"
    :data-part="name"
  />
</template>
