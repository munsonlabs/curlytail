<script setup lang="ts">
import { computed } from 'vue'
import { InsertPanel } from '@curlytail/pegboard/drag'
import { useLayoutEditor } from '../editor/useLayoutEditor'
import { insertGroups } from './insertGroups'
import type { FillItem } from './insertGroups'

const editor = useLayoutEditor()
const groups = computed(() => insertGroups(editor.definitions))
const note = computed(() =>
  editor.selected
    ? `Click to have #${editor.selected} take that widget's items, or drag onto a slot. Several on one slot are any of them.`
    : 'Drag onto a slot: it takes the items that widget draws. Several on one slot are any of them.',
)
const add = (item: FillItem) => editor.selected && editor.fill({ id: editor.selected, entry: item.entry })
</script>

<template>
  <InsertPanel :groups="groups" :note="note" searchable search-placeholder="Find a widget or a variant" @insert="add" />
</template>
