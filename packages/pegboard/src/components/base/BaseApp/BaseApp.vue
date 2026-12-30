<script setup lang="ts">
import { computed, onMounted, reactive, ref, useTemplateRef } from 'vue'
import { ConfigProvider, TooltipProvider } from 'reka-ui'
import { useWindowSize } from '@vueuse/core'
import BaseToaster from '../BaseToaster/BaseToaster.vue'
import { provideLabels } from '../../../composables/useLabels'
import { providePageRoom } from '../../../composables/usePageRoom'
import { type PinSide, providePins } from '../../../composables/usePins'
import { provideContainedRoot } from '../../../composables/useContainedRoot'
import { provideSchemeMode } from '../../../composables/usePageScheme'
import { providePortalTarget } from '../../../composables/usePortalTarget'
import { provideToaster } from '../../../composables/useToaster'
import { accentShades } from '../../../utils/accent'
import type { BaseDirection } from '../../../types/base'
import type { BaseAppProps } from './scripts/BaseApp.types'

const props = withDefaults(defineProps<BaseAppProps>(), { tooltipDelay: 700, contained: false })
const root = useTemplateRef<HTMLElement>('root')
const portals = useTemplateRef<HTMLElement>('portals')
providePortalTarget(portals)
if (props.contained) provideContainedRoot(root)
if (props.contained || props.scheme) provideSchemeMode(props.contained ? root : undefined, () => props.scheme)
provideToaster()
provideLabels(() => props.labels)

// What's held at each side by a pinned panel: the widest is the room it takes, the page squeezed beside it.
const pinTargets = { start: useTemplateRef<HTMLElement>('pinStart'), end: useTemplateRef<HTMLElement>('pinEnd') }
const held = reactive(new Map<symbol, { side: PinSide; width: () => number }>())
const widestAt = (side: PinSide) => Math.max(0, ...[...held.values()].filter((each) => each.side === side).map((each) => each.width()))
const pinned = computed(() => held.size > 0)
if (!props.contained)
  providePins({
    target: (side) => pinTargets[side].value,
    hold(side, width) {
      const key = Symbol(side)
      held.set(key, { side, width })
      return () => held.delete(key)
    },
  })

// The page's own, read once it's in the browser: until then the root says nothing, and inherits `<html dir>`.
const pageDirection = ref<BaseDirection>()
onMounted(() => (pageDirection.value = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr'))
const shownDirection = computed(() => props.dir ?? pageDirection.value)

// The window less what's pinned, so what sizes itself to the page (the docks, a phone's sheets) does to what's left.
if (!props.contained) {
  const { width: windowWidth } = useWindowSize()
  providePageRoom(
    computed(() => {
      const [leftPin, rightPin] = shownDirection.value === 'rtl' ? [widestAt('end'), widestAt('start')] : [widestAt('start'), widestAt('end')]
      return { left: leftPin, right: windowWidth.value - rightPin, width: windowWidth.value - leftPin - rightPin }
    }),
  )
}

// The accent as each scheme draws it, the one in use picked by the scheme where it's drawn.
const accentTokens = computed(() => {
  const shades = props.accent ? accentShades(props.accent) : undefined
  if (!shades) return undefined
  return {
    '--editor-primary': `light-dark(${shades.light.primary}, ${shades.dark.primary})`,
    '--editor-primary-soft': `light-dark(${shades.light.soft}, ${shades.dark.soft})`,
  }
})
</script>

<template>
  <div
    ref="root"
    data-slot="root"
    :class="['editor-app', contained && 'editor-app-contained', pinned && 'editor-app-pinned', ui?.root]"
    :tabindex="contained ? -1 : undefined"
    :dir="shownDirection"
    :style="accentTokens"
  >
    <div v-if="!contained" ref="pinStart" class="editor-app-pin" data-side="start" :style="{ width: `${widestAt('start')}px` }" />
    <div class="editor-app-body">
      <ConfigProvider :dir="shownDirection ?? 'ltr'">
        <TooltipProvider :delay-duration="tooltipDelay">
          <BaseToaster v-bind="toaster">
            <slot :portal="portals ?? undefined" />
          </BaseToaster>
        </TooltipProvider>
      </ConfigProvider>
      <div ref="portals" data-slot="portals" :class="['editor-app-portals', ui?.portals]" />
    </div>
    <div v-if="!contained" ref="pinEnd" class="editor-app-pin" data-side="end" :style="{ width: `${widestAt('end')}px` }" />
  </div>
</template>
