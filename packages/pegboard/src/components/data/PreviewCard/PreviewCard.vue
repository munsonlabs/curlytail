<script setup lang="ts">
import { useRouteLink } from '../../../composables/useRouteLink'
import type { PreviewCardProps, PreviewCardSlots } from './scripts/PreviewCard.types'

const props = withDefaults(defineProps<PreviewCardProps>(), { as: 'article', width: 360, scale: 0.5 })
const emit = defineEmits<{ open: [] }>()
const slots = defineSlots<PreviewCardSlots>()
const link = useRouteLink(
  () => props.to,
  () => undefined,
)
</script>

<template>
  <component
    :is="as"
    data-slot="root"
    :class="['preview-card', ui?.root]"
    :data-plain="plain || undefined"
    :style="{ '--preview-card-width': `${width}px`, '--preview-card-scale': scale }"
  >
    <div data-slot="stage" :class="['preview-card-stage', 'editor-stage', ui?.stage]">
      <div v-if="slots.default" data-slot="preview" :class="['preview-card-preview', ui?.preview]" inert><slot /></div>
      <slot name="stage" />
    </div>
    <div data-slot="foot" :class="['preview-card-foot', ui?.foot]">
      <div data-slot="names" :class="['preview-card-names', ui?.names]">
        <p v-if="plain" data-slot="title" :class="['preview-card-title', ui?.title]">
          <slot name="title">{{ title }}</slot>
        </p>
        <a v-else-if="to !== undefined" :href="link.href.value" data-slot="title" :class="['preview-card-title', ui?.title]" @click="link.navigate">
          <slot name="title">{{ title }}</slot>
        </a>
        <button v-else type="button" data-slot="title" :class="['preview-card-title', ui?.title]" @click="emit('open')">
          <slot name="title">{{ title }}</slot>
        </button>
        <p v-if="description || slots.description" data-slot="description" :class="['preview-card-description', ui?.description]">
          <slot name="description">{{ description }}</slot>
        </p>
      </div>
      <span v-if="slots.status" data-slot="status" :class="['preview-card-status', ui?.status]"><slot name="status" /></span>
      <span v-if="slots.actions" data-slot="actions" :class="['preview-card-actions', ui?.actions]"><slot name="actions" /></span>
      <span v-if="slots.menu" data-slot="menu" :class="['preview-card-menu', ui?.menu]"><slot name="menu" /></span>
    </div>
  </component>
</template>

<style scoped src="./styles/PreviewCard.css"></style>
