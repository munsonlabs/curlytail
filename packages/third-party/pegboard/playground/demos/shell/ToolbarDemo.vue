<script setup lang="ts">
import { ref } from 'vue'
import { EditorToolbar, EditorToolbarButton, EditorToolbarSeparator, EditorToolbarToggles } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const tool = ref('select')
const marks = ref<string[]>(['bold'])
const said = ref('nothing yet')
const TOOLS = [
  { value: 'select', label: 'Select', icon: 'i-lucide-mouse-pointer-2', kbds: ['v'] },
  { value: 'hand', label: 'Pan', icon: 'i-lucide-hand', kbds: ['h'] },
  { value: 'text', label: 'Text', icon: 'i-lucide-type', kbds: ['t'] },
]
const MARKS = [
  { value: 'bold', label: 'Bold', icon: 'i-lucide-bold', kbds: ['meta', 'b'] },
  { value: 'italic', label: 'Italic', icon: 'i-lucide-italic', kbds: ['meta', 'i'] },
]
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Horizontal: toggles, one or several, and buttons">
      <EditorToolbar label="Editing">
        <EditorToolbarToggles v-model="tool" :items="TOOLS" label="Tools" />
        <EditorToolbarSeparator />
        <EditorToolbarToggles v-model="marks" :items="MARKS" type="multiple" label="Text marks" />
        <EditorToolbarSeparator />
        <EditorToolbarButton label="Undo" icon="i-lucide-undo-2" :kbds="['meta', 'z']" @click="said = 'Undo'" />
        <EditorToolbarButton label="Redo" icon="i-lucide-redo-2" disabled />
        <EditorToolbarButton label="Share" icon="i-lucide-share" show-label @click="said = 'Share'" />
      </EditorToolbar>
    </SpecimenRow>
    <SpecimenRow label="Vertical">
      <SpecimenItem label="float">
        <EditorToolbar label="Insert" orientation="vertical" float>
          <EditorToolbarButton label="A frame" icon="i-lucide-frame" @click="said = 'A frame'" />
          <EditorToolbarButton label="An image" icon="i-lucide-image" @click="said = 'An image'" />
          <EditorToolbarSeparator />
          <EditorToolbarButton label="Comments" icon="i-lucide-message-circle" @click="said = 'Comments'" />
        </EditorToolbar>
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
  <p>Tool: {{ tool }}; marks: {{ marks.join(', ') || 'none' }}; clicked: {{ said }}</p>
</template>
