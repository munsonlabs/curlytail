<script setup lang="ts">
import { computed } from 'vue'
import { useEditor } from '../state/createEditor'
import type { PartName } from '../types'

const props = defineProps<{ part: PartName; folded?: boolean }>()
const editor = useEditor()
const parts = computed(() => editor.shownParts(props.part))
</script>

<template>
  <component :is="part.component" v-for="part in parts" :key="part.key" v-bind="{ ...part.props, ...(part.menu && { folded }) }" />
</template>
