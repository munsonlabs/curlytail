<script setup lang="ts">
import { computed } from 'vue'
import { atBreakpoint, sectionsOf } from '@curlytail/core/editing'
import { BaseButton, BaseCaption, BaseDropdownMenu, BaseInput, EditorSection, EditorSegmented } from '@curlytail/pegboard'
import { useLayoutEditor } from '../editor/useLayoutEditor'
import { moveSection, moveSlot, moveToSection, orderIn, sectionOf } from '../model/order'
import { setRepeat } from '../model/sections'
import { addSlot, effectiveSlot } from '../model/slots'
import LayoutIssues from './LayoutIssues.vue'
import LayoutMatch from './LayoutMatch.vue'
import LayoutWidths from './LayoutWidths.vue'
import SectionBand from './SectionBand.vue'

const editor = useLayoutEditor()
const columns = computed(() => editor.layout.columns ?? 12)
const sections = computed(() =>
  sectionsOf(editor.layout).map((section, at) => ({ repeat: section.repeat, ids: orderIn(editor.layout, editor.editing, at) })),
)
const REPEATS = [
  { label: 'Once', value: 'once' },
  { label: 'Repeats', value: 'repeat', icon: 'i-lucide-repeat' },
]

function describe(id: string) {
  const slot = effectiveSlot(editor.layout, editor.editing, id)!
  const fill = slot.pin !== undefined ? `item ${slot.pin}` : `next ${slot.fill?.take ?? 1}`
  const rules = slot.fill?.where?.length ?? 0
  return {
    hidden: !!slot.hidden,
    size: `${atBreakpoint(slot.span, editor.breakpoint, columns.value)}/${columns.value}`,
    fill: rules ? `${fill} · ${rules} rule${rules === 1 ? '' : 's'}` : fill,
  }
}
const moveItems = (id: string) =>
  sections.value.map((_, at) => ({
    label: `To section ${at + 1}`,
    disabled: at === sectionOf(editor.layout, id),
    onSelect: () => editor.apply(moveToSection(editor.layout, id, at)),
  }))
function nudge(id: string, by: number) {
  const ids = orderIn(editor.layout, editor.editing, sectionOf(editor.layout, id))
  editor.apply(moveSlot(editor.layout, editor.editing, id, ids.indexOf(id) + by))
}
function add(section: number) {
  const { layout, id } = addSlot(editor.layout, undefined, section)
  editor.apply(layout)
  editor.selected = id
}
const setTimes = (section: number, typed: string) => editor.apply(setRepeat(editor.layout, section, Number(typed) || true))
</script>

<template>
  <div class="slots-panel">
    <!-- Which pages it's for, above what's on them: a variant changes the layout, never which pages are its. -->
    <LayoutMatch v-if="!editor.editing && !editor.simple" />
    <LayoutWidths v-if="!editor.editing" />
    <BaseCaption
      class="slots-panel-note"
      text="Sections fill top to bottom, each with the items left. One that repeats goes round until they run out."
    />
    <EditorSection
      v-for="(section, at) in sections"
      :key="at"
      :label="`Section ${at + 1}`"
      class="slots-panel-section"
      :data-repeats="section.repeat ? '' : undefined"
    >
      <template v-if="!editor.editing" #actions>
        <BaseButton icon="i-lucide-plus" size="xs" color="neutral" variant="ghost" aria-label="Add a slot here" @click="add(at)" />
        <BaseButton
          icon="i-lucide-chevron-up"
          size="xs"
          color="neutral"
          variant="ghost"
          aria-label="Section up"
          :disabled="at === 0"
          @click="editor.apply(moveSection(editor.layout, at, -1))"
        />
        <BaseButton
          icon="i-lucide-chevron-down"
          size="xs"
          color="neutral"
          variant="ghost"
          aria-label="Section down"
          :disabled="at === sections.length - 1"
          @click="editor.apply(moveSection(editor.layout, at, 1))"
        />
      </template>
      <div class="slots-panel-repeat">
        <EditorSegmented
          :model-value="section.repeat ? 'repeat' : 'once'"
          label="How often it fills"
          size="sm"
          :items="REPEATS"
          :disabled="!!editor.editing"
          @update:model-value="editor.apply(setRepeat(editor.layout, at, $event === 'repeat'))"
        />
        <template v-if="section.repeat">
          <BaseInput
            :model-value="section.repeat === true ? '' : section.repeat"
            type="number"
            min="1"
            placeholder="∞"
            size="xs"
            class="slots-panel-times"
            aria-label="How many times it repeats"
            :disabled="!!editor.editing"
            @change="setTimes(at, ($event.target as HTMLInputElement).value)"
          />
          <BaseCaption text="times" />
        </template>
      </div>
      <SectionBand :section="at" />
      <ul class="slots-panel-slots" :aria-label="`Section ${at + 1}'s slots`">
        <li v-for="id in section.ids" :key="id" class="slots-panel-slot" :data-selected="editor.selected === id || undefined">
          <button type="button" class="slots-panel-pick" :aria-pressed="editor.selected === id" @click="editor.selected = id">
            <code class="slots-panel-size">{{ describe(id).size }}</code>
            <code class="slots-panel-id" :data-hidden="describe(id).hidden || undefined">#{{ id }}</code>
            <span class="slots-panel-fill">{{ describe(id).fill }}</span>
          </button>
          <BaseDropdownMenu v-if="!editor.editing && sections.length > 1" :items="moveItems(id)" :content="{ align: 'end' }">
            <BaseButton icon="i-lucide-arrow-right-left" size="xs" color="neutral" variant="ghost" :aria-label="`Move #${id} to another section`" />
          </BaseDropdownMenu>
          <BaseButton icon="i-lucide-arrow-up" size="xs" color="neutral" variant="ghost" :aria-label="`Move #${id} up`" @click="nudge(id, -1)" />
          <BaseButton icon="i-lucide-arrow-down" size="xs" color="neutral" variant="ghost" :aria-label="`Move #${id} down`" @click="nudge(id, 1)" />
        </li>
      </ul>
    </EditorSection>
    <LayoutIssues />
  </div>
</template>

<style scoped>
.slots-panel {
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  overflow-y: auto;
}

.slots-panel-note {
  padding: 0.5rem 0.75rem;
}

.slots-panel-repeat {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.slots-panel-times {
  width: 3.5rem;
}

.slots-panel-slots {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.slots-panel-slot {
  display: flex;
  align-items: center;
  gap: 0.125rem;
  border-radius: var(--editor-radius-base);
}

.slots-panel-slot[data-selected] {
  background: color-mix(in oklab, var(--editor-primary) 10%, transparent);
}

.slots-panel-pick {
  display: flex;
  min-width: 0;
  flex: 1;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0.375rem;
  font-size: 0.8125rem;
  text-align: start;
  cursor: pointer;
}

.slots-panel-size {
  width: 3rem;
  flex-shrink: 0;
  border-radius: var(--editor-radius-base);
  background: var(--editor-field);
  font-size: 0.6875rem;
  text-align: center;
  color: var(--editor-text-muted);
}

.slots-panel-id {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.slots-panel-id[data-hidden] {
  color: var(--editor-text-dimmed);
  text-decoration: line-through;
}

.slots-panel-fill {
  min-width: 0;
  overflow: hidden;
  font-size: 0.75rem;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--editor-text-muted);
}
</style>
