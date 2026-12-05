<script setup lang="ts">
import { computed, onMounted, ref, shallowRef, toRef, useTemplateRef, type Ref } from 'vue'
import { useResizeObserver } from '@vueuse/core'
import { NARROW_BELOW } from '../../../composables/useNarrowScreen'
import { useStored } from '../../../composables/useStored'
import { provideDashboard } from './scripts/useDashboard'
import type { DashboardGroupProps } from './scripts/DashboardGroup.types'

const props = withDefaults(defineProps<DashboardGroupProps>(), {
  storageKey: 'pegboard-dashboard',
  persistent: true,
  narrowBelow: NARROW_BELOW,
  variant: 'floating',
})
defineSlots<{ default?: (props: { narrow: boolean }) => unknown }>()

const root = useTemplateRef<HTMLElement>('root')
const width = ref(0)
useResizeObserver(root, ([entry]) => (width.value = entry.contentRect.width))
// Measured before it's first painted, so a phone never sees the wide frame first.
onMounted(() => (width.value = root.value!.getBoundingClientRect().width))
const narrow = computed(() => width.value > 0 && width.value < props.narrowBelow)
const tabs = ref(false)
const topBar = ref(false)

function keep<Value>(name: string, fallback: Value): Ref<Value> {
  return props.persistent ? useStored(`${props.storageKey}:${name}`, fallback) : (ref(fallback) as Ref<Value>)
}

provideDashboard({ narrow, variant: toRef(props, 'variant'), keep, sidebar: shallowRef(), tabs, topBar })
</script>

<template>
  <div
    ref="root"
    data-slot="root"
    :class="['dashboard-group', ui?.root]"
    :data-variant="variant"
    :data-narrow="narrow || undefined"
    :data-tabs="tabs || undefined"
    :data-top-bar="topBar || undefined"
  >
    <slot :narrow="narrow" />
  </div>
</template>

<style scoped src="./styles/DashboardGroup.css"></style>
