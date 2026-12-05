<script setup lang="ts">
import { VisuallyHidden } from 'reka-ui'
import type { BaseVisuallyHiddenProps } from './scripts/BaseVisuallyHidden.types'

withDefaults(defineProps<BaseVisuallyHiddenProps>(), { as: 'span' })
</script>

<template>
  <VisuallyHidden :as="as" data-slot="base" class="base-visually-hidden"><slot /></VisuallyHidden>
</template>
