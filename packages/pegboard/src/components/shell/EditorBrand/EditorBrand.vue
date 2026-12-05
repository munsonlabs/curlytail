<script setup lang="ts">
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import BaseVisuallyHidden from '../../base/BaseVisuallyHidden/BaseVisuallyHidden.vue'
import type { EditorBrandProps } from './scripts/EditorBrand.types'

withDefaults(defineProps<EditorBrandProps>(), { as: 'div', href: undefined, icon: undefined })
</script>

<template>
  <component :is="href ? 'a' : as" :href="href" data-slot="root" :class="['editor-brand', ui?.root]">
    <span v-if="$slots.mark || icon" data-slot="mark" :class="['editor-brand-mark', ui?.mark]" aria-hidden="true">
      <slot name="mark"><BaseIcon :name="icon!" /></slot>
    </span>
    <BaseVisuallyHidden v-if="hideName">{{ name }}</BaseVisuallyHidden>
    <span v-else data-slot="name" :class="['editor-brand-name', ui?.name]">{{ name }}</span>
  </component>
</template>

<style scoped src="./styles/EditorBrand.css"></style>
