<script setup lang="ts">
import { Widget } from '@curlytail/core'
import type { Definition, Scheme } from '@curlytail/core'
import { createPublication, hasErrors, matchDefinition } from '@curlytail/core/editing'
import { createStudio, JsonPanel, PropsPanel, provideStudio, StudioCanvas } from '@curlytail/editor'
import {
  BaseAlert,
  BaseBadge,
  BaseButton,
  BaseCaption,
  BaseDropdownMenu,
  BaseEmpty,
  BaseFormField,
  BaseSeparator,
  BaseTooltip,
  EditorChoice,
  StageFrame,
  StatusDot,
} from '@curlytail/pegboard'
import type { BaseMenuItem } from '@curlytail/pegboard'
import { useDocks } from '@curlytail/pegboard/docks'
import { computed, defineAsyncComponent, ref, shallowRef, useTemplateRef, watch } from 'vue'
import { drawableWidgets } from './drawable'
import { publishedFolder } from './install/publishedWidgets'
import { asJson, readJson } from './json'
import { problemPlace } from './problemPlace'
import { sampleLabel } from './sampleLabel'
import { publishLibrary } from './server'
import StudioFrame from './StudioFrame.vue'
import './studioIcons'
import type { LoadedApp } from './types'

// CodeMirror loads with the first JSON shown, not with the page.
const JsonEditor = defineAsyncComponent(() => import('@munsonlabs/jsonpad').then((jsonpad) => jsonpad.JsonEditor))

const props = defineProps<{ app: LoadedApp; widgets: readonly Definition[] }>()
const { kit, samples } = props.app
const folder = publishedFolder(props.app.id)

// The widget the first sample draws is the one opened.
const studio = createStudio({ kit, widgets: props.widgets, selectedId: matchDefinition(samples[0] ?? {}, props.widgets)?.id })
provideStudio(studio)

// Only a widget without errors reaches the preview: a warning still draws as written.
const library = shallowRef(drawableWidgets(kit, studio.widgets, []))
watch(
  () => studio.widgets,
  (widgets) => (library.value = drawableWidgets(kit, widgets, library.value)),
)

const dataText = ref(asJson(samples[0] ?? {}))
const dataRead = computed(() => readJson(dataText.value))
const data = ref<unknown>(samples[0] ?? {})
watch(dataRead, (read) => read.value !== undefined && (data.value = read.value))
const sampleItems: BaseMenuItem[] = samples.map((sample, at) => ({
  label: sampleLabel(sample, at),
  onSelect: () => (dataText.value = asJson(sample)),
}))

const picked = computed(() => matchDefinition(data.value, library.value))

const WIDTHS = [
  { value: 'narrow', label: 'Narrow', icon: 'i-lucide-smartphone', tip: 'Narrow, as a phone draws it' },
  { value: 'full', label: 'Full', icon: 'i-lucide-monitor', tip: 'The preview’s whole width' },
]
const SCHEMES = [
  { value: 'light', label: 'Light', icon: 'i-lucide-sun' },
  { value: 'dark', label: 'Dark', icon: 'i-lucide-moon' },
]
const previewWidth = ref('full')
const narrowPreview = computed(() => previewWidth.value === 'narrow')
const previewScheme = ref<Scheme>('light')
const schemeChoice = computed({ get: () => previewScheme.value, set: (scheme: string | number) => (previewScheme.value = scheme as Scheme) })
const widthChoice = computed({ get: () => previewWidth.value, set: (width: string | number) => (previewWidth.value = String(width)) })
const drawnVariant = ref('base')
const caption = computed(() => {
  if (!picked.value) return 'No widget’s match holds for this data'
  const drawnBy = `Drawn by “${picked.value.id}”`
  return drawnVariant.value === 'base' ? drawnBy : `${drawnBy}, as its “${drawnVariant.value}” variant`
})

const nameOf = (widget?: Definition) => (widget ? (widget.name ?? widget.id) : 'No widget')
const widgetItems = computed((): BaseMenuItem[] =>
  studio.widgets.map((widget) => ({
    label: nameOf(widget),
    type: 'checkbox',
    checked: widget.id === studio.selectedId,
    onSelect: () => studio.select(widget.id),
  })),
)
const errorCount = computed(() => studio.issues.filter((issue) => issue.severity !== 'warning').length)

const published = ref('')
const publishedWell = computed(() => published.value.startsWith('Published'))
async function publish() {
  const now = new Date()
  published.value = await publishLibrary(createPublication(kit, library.value, { publishedAt: now }), folder, now)
}

// Below this many px between the sides, they float over the preview rather than squeeze it.
const PREVIEW_MIN = 520
const docks = useDocks({
  storageKey: 'curlytail-studio',
  canvasMin: PREVIEW_MIN,
  panels: [
    { id: 'data', label: 'Data', icon: 'i-lucide-file', side: 'start', open: true },
    { id: 'props', label: 'Props', icon: 'i-lucide-sliders-horizontal', side: 'end', open: true, fit: true, float: false },
    { id: 'problems', label: 'Problems', icon: 'i-lucide-circle-alert', side: 'end', open: true, fit: true },
    { id: 'json', label: 'JSON', icon: 'i-lucide-braces', side: 'end', open: true },
  ],
})
const preview = useTemplateRef<HTMLElement>('preview')
const drawn = (selector: string) => preview.value?.querySelector(selector) ?? undefined
const pickedElement = () => (studio.node ? drawn(`[data-node-id=${JSON.stringify(studio.node)}]`) : undefined) ?? drawn('[data-widget]')
</script>

<template>
  <StudioFrame :docks="docks" :anchor="pickedElement">
    <template #start>
      <slot name="start" />
      <BaseSeparator orientation="vertical" />
      <BaseDropdownMenu :items="widgetItems" :content="{ align: 'start' }">
        <BaseButton
          class="studio-widgets"
          :label="nameOf(studio.selected)"
          trailing-icon="i-lucide-chevrons-up-down"
          color="neutral"
          variant="ghost"
        />
      </BaseDropdownMenu>
      <BaseTooltip text="Undo">
        <BaseButton
          class="studio-undo"
          icon="i-lucide-undo-2"
          color="neutral"
          variant="ghost"
          aria-label="Undo"
          :disabled="!studio.canUndo"
          @click="studio.undo"
        />
      </BaseTooltip>
      <BaseTooltip text="Redo">
        <BaseButton
          class="studio-redo"
          icon="i-lucide-redo-2"
          color="neutral"
          variant="ghost"
          aria-label="Redo"
          :disabled="!studio.canRedo"
          @click="studio.redo"
        />
      </BaseTooltip>
    </template>
    <template #end>
      <slot name="end" />
      <BaseButton class="studio-publish" label="Publish" icon="i-lucide-upload" color="neutral" @click="publish" />
    </template>
    <template #stage>
      <StageFrame class="studio-preview" label="Preview" aria-label="Preview">
        <template #tools>
          <EditorChoice v-model="widthChoice" :items="WIDTHS" label="Preview width" />
          <BaseSeparator orientation="vertical" />
          <EditorChoice v-model="schemeChoice" :items="SCHEMES" label="Preview scheme" />
        </template>
        <BaseAlert
          v-if="published"
          class="studio-published"
          aria-live="polite"
          :color="publishedWell ? 'success' : 'error'"
          variant="soft"
          :icon="publishedWell ? 'i-lucide-circle-check' : 'i-lucide-circle-alert'"
          :title="published"
        />
        <StudioCanvas>
          <div ref="preview" class="studio-preview-frame" :class="{ 'studio-preview-frame-narrow': narrowPreview }">
            <Widget :kit="kit" :definitions="library" :data="data" :scheme="previewScheme" @variant="drawnVariant = $event" />
          </div>
        </StudioCanvas>
        <template #foot><BaseCaption class="studio-preview-picked" :text="caption" /></template>
      </StageFrame>
    </template>
    <template #actions="{ panel }">
      <BaseDropdownMenu v-if="panel.id === 'data' && samples.length" :items="sampleItems" :content="{ align: 'end' }">
        <BaseButton class="studio-samples" label="Samples" trailing-icon="i-lucide-chevron-down" size="xs" color="neutral" variant="ghost" />
      </BaseDropdownMenu>
      <BaseBadge
        v-else-if="panel.id === 'problems' && studio.issues.length"
        size="sm"
        variant="soft"
        :color="errorCount ? 'error' : 'warning'"
        :label="String(studio.issues.length)"
      />
    </template>
    <template #panel="{ panel }">
      <section v-if="panel.id === 'data'" class="studio-data" aria-label="Data">
        <slot name="note" />
        <BaseFormField class="studio-data-field" :error="dataRead.problem" :ui="{ container: 'studio-data-field-box', error: 'studio-json-problem' }">
          <div class="studio-json-box">
            <JsonEditor v-model="dataText" class="studio-json-text studio-json-data" label="The data, as JSON" wrap />
          </div>
        </BaseFormField>
        <BaseCaption class="studio-data-help" text="What the kit’s sources read, as the app gives it: one of its samples, or typed here." />
      </section>
      <PropsPanel v-else-if="panel.id === 'props'" />
      <section v-else-if="panel.id === 'problems'" class="studio-problems" aria-label="Problems">
        <ul v-if="studio.issues.length" class="studio-problems-list">
          <li
            v-for="(problem, at) in studio.issues"
            :key="at"
            class="studio-problem"
            :class="problem.severity === 'warning' ? 'studio-problem-warning' : 'studio-problem-error'"
          >
            <StatusDot :color="problem.severity === 'warning' ? 'warning' : 'error'" />
            <span
              ><span class="studio-problem-place">{{ problemPlace(problem) }}:</span> {{ problem.message }}</span
            >
          </li>
        </ul>
        <BaseEmpty
          v-else
          class="studio-problems-none"
          icon="i-lucide-circle-check"
          description="No problems: it draws as written."
          variant="none"
          size="sm"
        />
        <BaseAlert
          v-if="hasErrors(studio.issues)"
          class="studio-problems-kept"
          color="warning"
          variant="soft"
          title="The preview keeps the last version without errors."
        />
      </section>
      <JsonPanel v-else />
    </template>
  </StudioFrame>
</template>

<style scoped>
.studio-preview-frame {
  max-width: 100%;
  margin-inline: auto;
}

.studio-preview-frame-narrow {
  width: 260px;
}

.studio-data,
.studio-data-field,
.studio-data-field-box,
.studio-problems,
.studio-problems-list {
  display: flex;
  flex-direction: column;
}

.studio-data,
.studio-data-field,
.studio-data-field-box {
  flex: 1;
  min-height: 0;
}

.studio-data,
.studio-problems {
  gap: 0.75rem;
  padding: 0.75rem;
}

.studio-json-box {
  display: flex;
  flex: 1;
  min-height: 12rem;
}

.studio-problems-list {
  gap: 0.375rem;
}

.studio-problem {
  display: flex;
  gap: 0.5rem;
  align-items: baseline;
}
</style>
