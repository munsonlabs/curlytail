<script setup lang="ts">
import { computed } from 'vue'
import { useEditor } from '@curlytail/editor'
import { forcedStateCss, styleState } from '../design/styleState'
import { effectiveNode } from '../model/fields'

const editor = useEditor()
const css = computed(() =>
  editor.selected && editor.node && editor.pointer === 'select'
    ? forcedStateCss(effectiveNode(editor.selected, editor.pinned, editor.node), styleState.value)
    : '',
)
</script>

<template>
  <component :is="'style'" v-if="css">{{ css }}</component>
</template>
