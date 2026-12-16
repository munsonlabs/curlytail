<script setup lang="ts">
import { computed } from 'vue'
import { useStudio } from '@curlytail/editor'
import { forcedStateCss, styleState } from '../design/styleState'
import { effectiveNode } from '../model/fields'

const studio = useStudio()
const css = computed(() =>
  studio.selected && studio.node && studio.pointer === 'select'
    ? forcedStateCss(effectiveNode(studio.selected, studio.pinned, studio.node), styleState.value)
    : '',
)
</script>

<template>
  <component :is="'style'" v-if="css">{{ css }}</component>
</template>
