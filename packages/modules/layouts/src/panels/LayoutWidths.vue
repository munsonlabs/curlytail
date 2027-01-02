<script setup lang="ts">
import { computed } from 'vue'
import { isComponent } from '@curlytail/core/definitions'
import { BaseCaption, BaseCheckbox, EditorSection, useStored } from '@curlytail/pegboard'
import { useLayoutEditor } from '../editor/useLayoutEditor'
import { setFullWidth } from '../model/match'

const editor = useLayoutEditor()
const widgets = computed(() => editor.definitions.filter((definition) => !isComponent(definition)))
const isFull = (id: string) => editor.layout.widths?.[id] === 'full'
const count = computed(() => widgets.value.filter((widget) => isFull(widget.id)).length)
const open = useStored('curlytail-layouts:full-width-open', false)
</script>

<template>
  <!-- Folded to start: it lists every widget the library has, and the sections under it are what's edited most. -->
  <EditorSection
    v-if="widgets.length"
    v-model:open="open"
    :label="count ? `Full width · ${count}` : 'Full width'"
    :changed="count ? 'this layout' : undefined"
  >
    <BaseCheckbox
      v-for="widget in widgets"
      :key="widget.id"
      :model-value="isFull(widget.id)"
      :label="widget.name ?? widget.id"
      size="sm"
      @update:model-value="editor.apply(setFullWidth(editor.layout, widget.id, $event === true))"
    />
    <BaseCaption text="A row of its own wherever it falls in the feed, whatever slot it's in." />
  </EditorSection>
</template>
