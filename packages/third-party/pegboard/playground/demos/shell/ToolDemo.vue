<script setup lang="ts">
import { ref } from 'vue'
import { EditorPill, ToolToggle } from '@munsonlabs/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const tool = ref('select')
const TOOLS = [
  { value: 'select', label: 'Select', key: 'v', icon: 'i-lucide-mouse-pointer-2', hint: 'Select: a click picks an element' },
  { value: 'try', label: 'Try', key: 'h', icon: 'i-lucide-hand', hint: 'Try: a click runs its action, as in an app' },
]
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Click a tool, or press V or H">
      <EditorPill>
        <ToolToggle v-model="tool" :items="TOOLS" />
      </EditorPill>
    </SpecimenRow>
  </SpecimenSheet>
  <p>{{ tool === 'select' ? 'Selecting' : 'Trying it out' }}</p>
</template>
