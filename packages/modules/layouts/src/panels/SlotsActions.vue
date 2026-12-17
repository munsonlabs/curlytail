<script setup lang="ts">
import { BaseButton, BaseTooltip } from '@curlytail/pegboard'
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
  <BaseTooltip v-if="!editor.editing" text="Add a section">
    <BaseButton icon="i-lucide-plus" size="xs" color="neutral" variant="ghost" aria-label="Add a section" @click="add" />
  </BaseTooltip>
</template>
