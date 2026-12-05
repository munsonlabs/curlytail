<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef } from 'vue'
import { ConfigProvider, TooltipProvider } from 'reka-ui'
import BaseToaster from '../BaseToaster/BaseToaster.vue'
import { provideLabels } from '../../../composables/useLabels'
import { providePortalTarget } from '../../../composables/usePortalTarget'
import { provideToaster } from '../../../composables/useToaster'
import type { BaseDirection } from '../../../types/base'
import type { BaseAppProps } from './scripts/BaseApp.types'

const props = withDefaults(defineProps<BaseAppProps>(), { tooltipDelay: 700 })
const portals = useTemplateRef<HTMLElement>('portals')
providePortalTarget(portals)
provideToaster()
provideLabels(() => props.labels)

// The page's own, read once it's in the browser: until then the root says nothing, and inherits `<html dir>`.
const pageDirection = ref<BaseDirection>()
onMounted(() => (pageDirection.value = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr'))
const shownDirection = computed(() => props.dir ?? pageDirection.value)
</script>

<template>
  <div data-slot="root" :class="['editor-app', ui?.root]" :dir="shownDirection">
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
