<script setup lang="ts">
import { Widget } from '@curlytail/core'
import { injectWebview } from './webview'

withDefaults(defineProps<{ name: string; data?: unknown; index?: number }>(), { data: () => ({}), index: 0 })
const webview = injectWebview()
</script>

<template>
  <Widget
    v-if="webview.part(name)"
    :kit="webview.kit.value"
    :definition="webview.part(name)"
    :definitions="webview.definitions.value"
    :data="data"
    :index="index"
    :context="webview.context"
    :data-part="name"
  />
</template>
