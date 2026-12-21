<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Widget, type Definition, type Kit, type TemplateChange, type TemplateSide } from '@curlytail/core'
import { compareWithTemplate, copyFromTemplate, mergeWithTemplate, rebaseOnTemplate, withoutTemplate } from '@curlytail/core/editing'
import { sampleFor } from '@curlytail/editor'
import {
  BaseAlert,
  BaseButton,
  BaseEmpty,
  BaseIcon,
  BaseModal,
  BaseRadioGroup,
  CardGrid,
  ConfirmButton,
  DisabledReason,
  LineDiff,
  PreviewCard,
  usePageScheme,
} from '@curlytail/pegboard'

const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{
  definition: Definition
  widget: Definition
  kit: Kit
  samples: readonly unknown[]
  definitions: readonly Definition[]
  context?: Record<string, unknown>
  cantEdit?: string
  saving?: boolean
}>()
const emit = defineEmits<{ save: [definition: Definition, said: string] }>()
const scheme = usePageScheme()

const name = computed(() => props.definition.name ?? props.definition.id)
const comparison = computed(() => compareWithTemplate(props.kit, props.definition, props.widget))
const picks = ref<Record<string, TemplateSide>>({})
watch(open, (opened) => opened && (picks.value = {}))
const merged = computed(() => mergeWithTemplate(props.kit, props.definition, props.widget, picks.value))

const clashCount = computed(() => comparison.value.clashes.length)
const mergeOff = computed(() => {
  if (props.cantEdit) return props.cantEdit
  const left = merged.value.unpicked.length
  if (left) return `Pick a side for ${left === 1 ? 'the clash' : `each of the ${left} clashes`} first`
  return merged.value.errors.length ? `The merge wouldn’t draw: ${merged.value.errors[0]!.message}` : undefined
})

const previews = computed(() => [
  { id: 'template', title: 'The template’s now', definition: props.widget },
  { id: 'library', title: 'Yours', definition: props.definition },
  { id: 'merged', title: 'Merged', definition: merged.value.definition },
])
const sample = computed(() => sampleFor(props.samples, props.definition))

const sides = computed(() => [
  { id: 'template', title: 'What the template changed', changes: comparison.value.template },
  { id: 'library', title: 'What you changed', changes: comparison.value.library },
])
const KIND_ICONS: Record<TemplateChange['kind'], string> = {
  added: 'i-lucide-plus',
  removed: 'i-lucide-minus',
  moved: 'i-lucide-corner-down-right',
  changed: 'i-lucide-pencil',
}
const clashItems = (template: string, library: string) => [
  { value: 'template', label: 'The template’s', description: template },
  { value: 'library', label: 'Yours', description: library },
]
const pick = (id: string, side: unknown) => (picks.value = { ...picks.value, [id]: side as TemplateSide })

const json = (definition: Definition) => JSON.stringify(withoutTemplate(definition), null, 2)

const takeTemplate = () => emit('save', copyFromTemplate(props.widget), `Took the template’s ${name.value}`)
const keepMine = () => emit('save', rebaseOnTemplate(props.definition, props.widget), `Kept your ${name.value}, on the template’s now`)
const merge = () => emit('save', merged.value.definition, `Merged the template’s changes into ${name.value}`)
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="`Review ${name}`"
    description="The template has changed this widget since it was copied, and so has this library."
    :ui="{ content: 'template-review' }"
  >
    <template #body>
      <div class="template-review-body">
        <CardGrid :columns="3">
          <PreviewCard v-for="preview in previews" :key="preview.id" :title="preview.title" :scale="0.45" plain>
            <template v-if="sample !== undefined" #default>
              <Widget :kit="kit" :definition="preview.definition" :definitions="definitions" :data="sample" :context="context" :scheme="scheme" />
            </template>
            <template v-else #stage>
              <BaseEmpty variant="none" size="sm" icon="i-lucide-square-dashed" title="No sample for this one yet" class="template-review-empty" />
            </template>
          </PreviewCard>
        </CardGrid>

        <div class="template-review-sides">
          <section v-for="side in sides" :key="side.id" :aria-label="side.title" class="template-review-side">
            <h3 class="template-review-heading">{{ side.title }}</h3>
            <ul v-if="side.changes.length" class="template-review-changes">
              <li v-for="change in side.changes" :key="change.says" class="template-review-change">
                <BaseIcon :name="KIND_ICONS[change.kind]" class="template-review-change-icon" />
                <span>{{ change.says }}</span>
              </li>
            </ul>
            <p v-else class="template-review-none">Nothing</p>
          </section>
        </div>

        <section v-if="clashCount" aria-label="Clashes" class="template-review-clashes">
          <h3 class="template-review-heading">Where you both changed the same thing</h3>
          <BaseRadioGroup
            v-for="clash in comparison.clashes"
            :key="clash.id"
            :model-value="picks[clash.id]"
            :legend="clash.says"
            :items="clashItems(clash.template, clash.library)"
            orientation="horizontal"
            variant="card"
            :disabled="!!cantEdit"
            @update:model-value="pick(clash.id, $event)"
          />
        </section>

        <BaseAlert
          v-if="merged.errors.length"
          color="warning"
          variant="soft"
          icon="i-lucide-triangle-alert"
          title="The merge wouldn’t draw"
          :description="merged.errors.map((error) => error.message).join('; ')"
        />

        <section aria-label="The merge against yours" class="template-review-diff">
          <h3 class="template-review-heading">The merge against yours</h3>
          <LineDiff :before="json(definition)" :after="json(merged.definition)" label="The merge against yours" />
        </section>
      </div>
    </template>
    <template #footer>
      <div class="template-review-actions">
        <DisabledReason v-slot="{ off }" :reason="cantEdit">
          <ConfirmButton
            label="Take the template’s"
            question="Lose your changes?"
            icon="i-lucide-layout-template"
            :disabled="off || saving"
            @confirm="takeTemplate"
          />
        </DisabledReason>
        <DisabledReason v-slot="{ off }" :reason="cantEdit">
          <BaseButton label="Keep mine" icon="i-lucide-undo-2" color="neutral" variant="outline" :disabled="off || saving" @click="keepMine" />
        </DisabledReason>
        <DisabledReason v-slot="{ off }" :reason="mergeOff">
          <BaseButton label="Merge" icon="i-lucide-git-merge" :disabled="off" :loading="saving" @click="merge" />
        </DisabledReason>
      </div>
    </template>
  </BaseModal>
</template>

<style scoped>
:global(.template-review) {
  --base-modal-width: 64rem;
}
.template-review-body {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
.template-review-empty {
  height: 100%;
}
.template-review-sides {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
}
.template-review-side,
.template-review-clashes,
.template-review-diff {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.template-review-heading {
  font-size: 0.8125rem;
  font-weight: 600;
}
.template-review-changes {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  font-size: 0.8125rem;
}
.template-review-change {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}
.template-review-change-icon {
  flex-shrink: 0;
  translate: 0 0.125rem;
  color: var(--editor-text-muted);
}
.template-review-none {
  color: var(--editor-text-muted);
  font-size: 0.8125rem;
}
.template-review-actions {
  display: flex;
  width: 100%;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.5rem;
}
</style>
