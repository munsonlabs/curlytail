<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef } from 'vue'
import { ConfigProvider, TooltipProvider } from 'reka-ui'
import BaseToaster from '../BaseToaster/BaseToaster.vue'
import { provideLabels } from '../../../composables/useLabels'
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

// The page's own, read once it's in the browser: until then the root says nothing, and inherits `<html dir>`.
const pageDirection = ref<BaseDirection>()
onMounted(() => (pageDirection.value = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr'))
const shownDirection = computed(() => props.dir ?? pageDirection.value)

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
    :class="['editor-app', contained && 'editor-app-contained', ui?.root]"
    :tabindex="contained ? -1 : undefined"
    :dir="shownDirection"
    :style="accentTokens"
  >
    <ConfigProvider :dir="shownDirection ?? 'ltr'">
      <TooltipProvider :delay-duration="tooltipDelay">
        <BaseToaster v-bind="toaster">
          <slot :portal="portals ?? undefined" />
        </BaseToaster>
      </TooltipProvider>
    </ConfigProvider>
    <div ref="portals" data-slot="portals" :class="['editor-app-portals', ui?.portals]" />
  </div>
</template>
