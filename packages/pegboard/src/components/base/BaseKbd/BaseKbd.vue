<script setup lang="ts">
import { computed } from 'vue'
import { keyLabel } from '../../../utils/keyLabel'
import type { BaseKbdProps } from './scripts/BaseKbd.types'

const props = withDefaults(defineProps<BaseKbdProps>(), { size: 'md', variant: 'outline' })
const label = computed(() => keyLabel(props.value))
</script>

<template>
  <kbd data-slot="base" class="base-kbd" :data-size="size" :data-variant="variant"
    ><slot>{{ label }}</slot></kbd
  >
</template>

<style scoped src="./styles/BaseKbd.css"></style>
