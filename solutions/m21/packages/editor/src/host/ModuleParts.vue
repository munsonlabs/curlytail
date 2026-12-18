<script setup>
import { useHost } from './host.js'

defineOptions({ inheritAttrs: false })
const props = defineProps({ place: { type: String, required: true } })
const parts = useHost().partsAt(props.place)
</script>

<template>
  <component :is="part" v-for="(part, index) in parts" :key="index" v-bind="$attrs" />
</template>
