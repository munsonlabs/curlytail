<script setup lang="ts">
import { computed } from 'vue'
import { InsertPanel } from '@curlytail/pegboard/drag'
import { useAddBlock } from '../editing/useAddBlock'
import { useEditing } from '../editing/useEditing'
import { insertGroups } from './insertGroups'

const { editor, kit } = useEditing()
const { addBlock } = useAddBlock()
const groups = computed(() => insertGroups(kit.value, editor.selected, editor.widgets))
const note = computed(() => `Click to add ${editor.node ? 'by what’s selected' : 'to the widget'}, or drag onto the canvas or a layer.`)
</script>

<template>
  <InsertPanel
    class="insert-tab"
    :groups="groups"
    :note="note"
    :unavailable="!editor.selected ? 'Open a widget to add to it.' : editor.pinned ? 'Blocks go in the base: go back to it to add one.' : undefined"
    @insert="(item) => addBlock(item.type, item.props)"
  />
</template>
