<script setup lang="ts">
import { computed } from 'vue'
import { InsertPanel } from '@curlytail/pegboard'
import { useAddBlock } from '../editing/useAddBlock'
import { useEditing } from '../editing/useEditing'
import { insertGroups } from './insertGroups'

const { studio, kit } = useEditing()
const { addBlock } = useAddBlock()
const groups = computed(() => insertGroups(kit.value, studio.selected, studio.widgets))
const note = computed(() => `Click to add ${studio.node ? 'by what’s selected' : 'to the widget'}, or drag onto the canvas or a layer.`)
</script>

<template>
  <InsertPanel
    class="insert-tab"
    :groups="groups"
    :note="note"
    :unavailable="!studio.selected ? 'Open a widget to add to it.' : studio.pinned ? 'Blocks go in the base: go back to it to add one.' : undefined"
    @insert="(item) => addBlock(item.type, item.props)"
  />
</template>
