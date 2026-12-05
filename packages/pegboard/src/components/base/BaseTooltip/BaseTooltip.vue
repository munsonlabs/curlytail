<script setup lang="ts">
import { computed, type FunctionalComponent } from 'vue'
import { injectTooltipProviderContext, TooltipContent, TooltipPortal, TooltipProvider, TooltipRoot, TooltipTrigger } from 'reka-ui'
import BaseKbd from '../BaseKbd/BaseKbd.vue'
import { usePortalTarget } from '../../../composables/usePortalTarget'
import type { BaseTooltipProps } from './scripts/BaseTooltip.types'

defineOptions({ inheritAttrs: false })
const props = defineProps<BaseTooltipProps>()
const slots = defineSlots<{ default?: (props: { open: boolean }) => unknown; content?: () => unknown }>()

const portalTarget = usePortalTarget()
const PassThrough: FunctionalComponent = (_, { slots: inner }) => inner.default?.()
const Provider = injectTooltipProviderContext(null) ? PassThrough : TooltipProvider
const content = computed(() => ({ side: 'bottom' as const, sideOffset: 8, collisionPadding: 8, ...props.content }))
const hidden = computed(() => props.disabled || !(props.text || props.kbds?.length || slots.content))
</script>

<template>
  <component :is="Provider">
    <TooltipRoot v-slot="{ open }" :delay-duration="delayDuration" :ignore-non-keyboard-focus="ignoreNonKeyboardFocus" :disabled="hidden">
      <TooltipTrigger v-if="slots.default || reference" v-bind="$attrs" as-child :reference="reference">
        <slot :open="open" />
      </TooltipTrigger>
      <TooltipPortal :to="portalTarget">
        <TooltipContent v-bind="content" data-slot="content" :class="['base-tooltip', ui?.content]">
          <slot name="content">
            <span v-if="text" data-slot="text" :class="['base-tooltip-text', ui?.text]">{{ text }}</span>
            <span v-if="kbds?.length" data-slot="kbds" :class="['base-tooltip-kbds', ui?.kbds]">
              <BaseKbd v-for="key in kbds" :key="key" :value="key" size="sm" />
            </span>
          </slot>
        </TooltipContent>
      </TooltipPortal>
    </TooltipRoot>
  </component>
</template>

<style src="./styles/BaseTooltip.content.css"></style>
