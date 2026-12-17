<script setup lang="ts">
import { BaseButton } from '@curlytail/pegboard'
import { useLayoutEditor } from '../editor/useLayoutEditor'
import { addSection } from '../model/sections'

const editor = useLayoutEditor()
function add() {
  const { layout, id } = addSection(editor.layout)
  editor.apply(layout)
  editor.selected = id
}
</script>

<template>
  <BaseButton v-if="!editor.editing" label="Add a section" icon="i-lucide-plus" size="xs" color="neutral" variant="ghost" @click="add" />
</template>
