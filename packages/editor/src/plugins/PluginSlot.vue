<script setup lang="ts">
import { computed } from 'vue'
import { useStudio } from '../state/createStudio'
import type { PartName } from '../types'

const props = defineProps<{ part: PartName; folded?: boolean }>()
const studio = useStudio()
const parts = computed(() => studio.shownParts(props.part))
</script>

<template>
  <component :is="part.component" v-for="part in parts" :key="part.key" v-bind="{ ...part.props, ...(part.menu && { folded }) }" />
</template>
