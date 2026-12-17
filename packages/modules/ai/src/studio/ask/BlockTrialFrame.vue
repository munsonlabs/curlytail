<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import type { TokenValues } from '@curlytail/core'
import { usePageScheme } from '@curlytail/pegboard'
import { trialPage } from './blockTrial'

// A block the AI wrote, drawn where it can do no harm: in a sandboxed frame of its own, with its defaults, in the
// library's look and the studio's scheme, as tall as it draws.
const props = defineProps<{ code: string; vars?: TokenValues }>()
const scheme = usePageScheme()
const key = `shown-${Math.random().toString(36).slice(2)}`
const page = computed(() => trialPage({ code: props.code, key, vars: props.vars, scheme: scheme.value === 'dark' ? 'dark' : 'light' }))

const frame = ref<HTMLIFrameElement>()
const height = ref(160)
function hear(event: MessageEvent<{ trial?: string; height?: number }>) {
  if (event.source !== frame.value?.contentWindow || event.data?.trial !== key || !event.data.height) return
  height.value = Math.min(900, Math.max(60, event.data.height))
}
addEventListener('message', hear)
onBeforeUnmount(() => removeEventListener('message', hear))
</script>

<template>
  <iframe
    ref="frame"
    class="block-trial-frame"
    sandbox="allow-scripts"
    referrerpolicy="no-referrer"
    title="The block, drawn as it defaults"
    :srcdoc="page"
    :style="{ height: `${height}px` }"
  />
</template>

<style scoped>
.block-trial-frame {
  display: block;
  width: 100%;
  border: 1px solid var(--editor-border);
  border-radius: var(--editor-radius-surface);
}
</style>
