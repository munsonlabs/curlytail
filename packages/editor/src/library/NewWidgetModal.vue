<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Definition } from '@curlytail/core'
import { isComponent } from '@curlytail/core/definitions'
import { BaseFormField, BaseRadioGroup, BaseSelect, NameIdModal } from '@curlytail/pegboard'
import MatchFields from '../match/MatchFields.vue'
import { rulesOf } from '../match/conditions'
import type { Rule } from '../match/conditions'
import { newDefinition } from './newDefinition'
import type { DefinitionKind } from './newDefinition'

const open = defineModel<boolean>('open', { default: false })
const props = withDefaults(defineProps<{ widgets?: readonly Definition[]; samples?: readonly unknown[] }>(), { widgets: () => [], samples: () => [] })
const emit = defineEmits<{ create: [definition: Definition] }>()

// A select can't hold an empty value, so starting blank has a name no widget's id can be.
const BLANK = ' blank'
const KINDS = [
  { label: 'Widget', value: 'widget', description: 'Draws data: its own match picks what it draws' },
  { label: 'Component', value: 'component', description: 'A piece widgets reuse, given props' },
]
const kind = ref<DefinitionKind>('widget')
const name = ref('')
const id = ref('')
const startFrom = ref(BLANK)
const rules = ref<Rule[]>([])
watch(open, (opened) => {
  if (!opened) return
  kind.value = 'widget'
  name.value = ''
  id.value = ''
  startFrom.value = BLANK
  rules.value = []
})
watch(kind, () => (startFrom.value = BLANK))
// A copy starts from the rules its widget has, to change.
watch(startFrom, (from) => (rules.value = rulesOf(props.widgets.find((widget) => widget.id === from)?.match)))

const startItems = computed(() => [
  { label: 'Blank', value: BLANK },
  ...props.widgets
    .filter((widget) => isComponent(widget) === (kind.value === 'component'))
    .map((widget) => ({ label: `A copy of ${widget.name ?? widget.id}`, value: widget.id })),
])
const taken = computed(() => props.widgets.some((widget) => widget.id === id.value))

function create() {
  const copy = props.widgets.find((widget) => widget.id === startFrom.value)
  emit('create', newDefinition({ kind: kind.value, copy, rules: rules.value, id: id.value, name: name.value, library: props.widgets }))
  open.value = false
}
</script>

<template>
  <NameIdModal
    v-model:open="open"
    v-model:name="name"
    v-model:id="id"
    :title="kind === 'component' ? 'New component' : 'New widget'"
    :description="
      kind === 'component'
        ? 'Widgets use it like any block, giving it props: change it once, and every widget using it changes.'
        : 'It’s added at the end of the library: widgets before it draw the data they take first.'
    "
    placeholder="Podcast row"
    :error="taken ? 'Something in the library has this id' : undefined"
    :ui="{ content: 'new-widget-modal' }"
    @create="create"
  >
    <BaseRadioGroup v-model="kind" :items="KINDS" orientation="horizontal" variant="card" indicator="hidden" legend="What it is" />
    <BaseFormField label="Start from">
      <BaseSelect v-model="startFrom" :items="startItems" class="new-widget-modal-start" />
    </BaseFormField>
    <BaseFormField v-if="kind === 'widget'" label="When it draws">
      <MatchFields v-model:rules="rules" :samples="samples" />
    </BaseFormField>
  </NameIdModal>
</template>

<style scoped>
.new-widget-modal-start {
  width: 100%;
}
</style>

<style>
.new-widget-modal {
  max-width: 42rem;
}
</style>
