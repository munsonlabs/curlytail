<script setup lang="ts">
import { ref } from 'vue'
import { EditorChoice, EditorChoicesMenu, EditorPill, type ChoiceValue } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const SCHEMES = [
  { value: 'auto', label: 'Page', icon: 'i-lucide-monitor', tip: 'Follows the page' },
  { value: 'light', label: 'Light', icon: 'i-lucide-sun' },
  { value: 'dark', label: 'Dark', icon: 'i-lucide-moon' },
]
const WIDTHS = [
  { value: 'narrow', label: 'Narrow', icon: 'i-lucide-smartphone' },
  { value: 'wide', label: 'Wide', icon: 'i-lucide-monitor' },
]
const scheme = ref<ChoiceValue>('light')
const width = ref<ChoiceValue>('wide')
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="One choice, as room allows">
      <SpecimenItem label="buttons">
        <EditorPill><EditorChoice v-model="scheme" :items="SCHEMES" label="Scheme" /></EditorPill>
      </SpecimenItem>
      <SpecimenItem label="cycle">
        <EditorPill><EditorChoice v-model="scheme" :items="SCHEMES" label="Scheme" as="cycle" /></EditorPill>
      </SpecimenItem>
      <SpecimenItem label="menu">
        <EditorPill><EditorChoice v-model="scheme" :items="SCHEMES" label="Scheme" as="menu" text="Scheme" /></EditorPill>
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="Several choices">
      <SpecimenItem label="EditorChoicesMenu">
        <EditorPill>
          <EditorChoicesMenu
            label="Preview"
            icon="i-lucide-eye"
            :groups="[
              { items: SCHEMES, value: scheme, choose: (next) => (scheme = next) },
              { items: WIDTHS, value: width, choose: (next) => (width = next) },
            ]"
          />
        </EditorPill>
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
  <p>{{ scheme }}, {{ width }}</p>
</template>
