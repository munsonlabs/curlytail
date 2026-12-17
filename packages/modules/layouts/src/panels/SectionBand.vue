<script setup lang="ts">
import { computed, ref } from 'vue'
import { BaseButton, EditorSegmented, InspectorRow, LightDarkField } from '@curlytail/pegboard'
import { useLayoutEditor } from '../editor/useLayoutEditor'
import { bandColours, CORNERS, PADDINGS, stepOf, swatchOf, textColours } from '../model/bandLook'
import { removeSectionStyle, sectionStyle, setSectionStyle } from '../model/sections'
import type { BandProperty, Step } from '../types'

const props = defineProps<{ section: number }>()
const editor = useLayoutEditor()

const style = computed(() => sectionStyle(editor.layout, editor.editing, props.section) ?? {})
// A section without a band shows only the button that gives it one.
const adding = ref(false)
const shown = computed(() => adding.value || Object.keys(style.value).length > 0)
const kit = computed(() => editor.props.kit)
const colourOf = (value: string) => swatchOf(value, kit.value)
const nameOf = (value: string) => value.replace(/^var\(--w-(.*)\)$/, '$1')
const valueOf = (property: BandProperty) => {
  const value = style.value[property]
  return value === undefined ? undefined : String(value)
}

const set = (property: BandProperty, value: string | undefined) =>
  editor.apply(setSectionStyle(editor.layout, editor.editing, props.section, property, value))
function start() {
  adding.value = true
  if (!style.value.background) set('background', 'var(--w-surface)')
}
function remove() {
  adding.value = false
  editor.apply(removeSectionStyle(editor.layout, editor.editing, props.section))
}
// A value typed into the JSON is shown as itself, a step of its own.
const stepsWith = (steps: readonly Step[], value: string | undefined) =>
  stepOf(steps, value) === 'custom' ? [...steps, { label: String(value), value: 'custom' }] : [...steps]
</script>

<template>
  <BaseButton v-if="!shown" label="Add a background" icon="i-lucide-paint-bucket" size="xs" color="neutral" variant="ghost" @click="start" />
  <div v-else class="section-band">
    <InspectorRow label="Background">
      <LightDarkField
        :model-value="valueOf('background')"
        label="Background"
        :swatches="bandColours(kit)"
        :colour-of="colourOf"
        :text-of="nameOf"
        start="var(--w-surface)"
        @update:model-value="set('background', $event)"
      />
    </InspectorRow>
    <InspectorRow label="Text">
      <LightDarkField
        :model-value="valueOf('color')"
        label="Text"
        :swatches="textColours(kit)"
        :colour-of="colourOf"
        :text-of="nameOf"
        placeholder="As it is"
        start="var(--w-text)"
        @update:model-value="set('color', $event)"
      />
    </InspectorRow>
    <InspectorRow label="Padding">
      <EditorSegmented
        :model-value="stepOf(PADDINGS, valueOf('padding'))"
        label="Band padding"
        size="sm"
        :items="stepsWith(PADDINGS, valueOf('padding'))"
        @update:model-value="$event !== 'custom' && set('padding', $event)"
      />
    </InspectorRow>
    <InspectorRow label="Corners">
      <EditorSegmented
        :model-value="stepOf(CORNERS, valueOf('border-radius'))"
        label="Band corners"
        size="sm"
        :items="stepsWith(CORNERS, valueOf('border-radius'))"
        @update:model-value="$event !== 'custom' && set('border-radius', $event)"
      />
    </InspectorRow>
    <BaseButton
      :label="editor.editing ? 'Back to the section’s own' : 'Remove the background'"
      size="xs"
      color="neutral"
      variant="ghost"
      @click="remove"
    />
  </div>
</template>

<style scoped>
.section-band {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
</style>
