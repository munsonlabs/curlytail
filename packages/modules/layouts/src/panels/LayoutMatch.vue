<script setup lang="ts">
import { computed } from 'vue'
import { contextValues } from '@curlytail/core/editing'
import { IfField } from '@curlytail/editor'
import { BaseCaption, EditorSection } from '@curlytail/pegboard'
import { useLayoutEditor } from '../editor/useLayoutEditor'
import { withMatchTest } from '../model/match'

const editor = useLayoutEditor()
// A page has no item: its rules read the app's context, through the kit's sources.
const values = computed(() => contextValues(editor.props.kit))
const tests = computed(() => editor.layout.match ?? [])
</script>

<template>
  <EditorSection label="Used when…" :changed="tests.length ? 'this layout' : undefined">
    <template v-for="(test, at) in tests" :key="at">
      <BaseCaption v-if="at" text="and" />
      <IfField :model-value="test" :values="values" @update:model-value="editor.apply(withMatchTest(editor.layout, at, $event))" />
    </template>
    <IfField
      :model-value="undefined"
      :values="values"
      :none="tests.length ? 'Always' : 'Any page'"
      @update:model-value="editor.apply(withMatchTest(editor.layout, tests.length, $event))"
    />
    <BaseCaption :text="tests.length ? 'Used for pages where all of these hold.' : 'No rules: used for any page no layout before it takes.'" />
  </EditorSection>
</template>
