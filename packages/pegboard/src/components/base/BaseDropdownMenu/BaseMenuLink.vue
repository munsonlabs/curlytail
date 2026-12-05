<script setup lang="ts">
import { useRouteLink } from '../../../composables/useRouteLink'
import type { BaseLinkTo } from '../../../types/base'

const props = defineProps<{ to?: BaseLinkTo; target?: string; disabled?: boolean }>()
const link = useRouteLink(
  () => props.to,
  () => props.target,
)
</script>

<template>
  <a
    v-if="to !== undefined"
    :href="disabled ? undefined : link.href.value"
    :target="target"
    :rel="link.rel.value"
    :data-active="link.active.value || undefined"
    @click="link.navigate"
    ><slot
  /></a>
  <button v-else type="button"><slot /></button>
</template>
