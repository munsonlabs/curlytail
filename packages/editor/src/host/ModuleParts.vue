<script setup lang="ts">
import { useHost } from './host'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ place: string }>()
const parts = useHost().partsAt(props.place)
</script>

<template>
  <component :is="part" v-for="(part, index) in parts" :key="index" v-bind="$attrs" />
</template>
