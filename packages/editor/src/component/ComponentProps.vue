<script setup lang="ts">
import { computed } from 'vue'
import type { ComponentProp } from '@curlytail/core'
import {
  BarPopover,
  BaseButton,
  BaseCaption,
  BaseDropdownMenu,
  BaseInput,
  BaseSelect,
  BaseSwitch,
  EditorSection,
  InspectorRow,
} from '@curlytail/pegboard'
import { useEditor } from '../state/createEditor'
import { addProp, PROP_TYPES, propSetBy, removeProp, renameProp, setPropField } from './componentEdit'
import { defaultText, readDefault } from './readDefault'

const editor = useEditor()
const props = computed(() => Object.entries(editor.selected?.props ?? {}))
const set = (name: string, change: Partial<ComponentProp>) => editor.apply((draft) => setPropField(draft, name, change))
const rename = (from: string, event: Event) => editor.apply((draft) => renameProp(draft, from, (event.target as HTMLInputElement).value.trim()))
const typed = (event: Event) => (event.target as HTMLInputElement).value
function deleteItems(name: string) {
  const setBy = editor.selected ? propSetBy(editor.widgets, editor.selected.id, name) : 0
  return [
    [
      {
        label: setBy ? `Delete (set by ${setBy})` : 'Delete',
        icon: 'i-lucide-trash-2',
        color: 'error' as const,
        onSelect: () => editor.apply((draft) => removeProp(draft, name)),
      },
    ],
  ]
}
</script>

<template>
  <BarPopover
    icon="i-lucide-sliders-vertical"
    label="Its props"
    :tip="`Its props: ${props.length}`"
    width="24rem"
    :ui="{ button: 'component-props-button' }"
  >
    <div class="component-props">
      <BaseCaption text="What each use of it is given, read inside as props.<name>" />
      <EditorSection v-for="[name, declared] in props" :key="name" :label="name" :data-prop-declared="name">
        <template #actions>
          <BaseDropdownMenu :items="deleteItems(name)" :content="{ align: 'end' }">
            <BaseButton icon="i-lucide-ellipsis" size="xs" color="neutral" variant="ghost" :aria-label="`${name}'s actions`" />
          </BaseDropdownMenu>
        </template>
        <div class="component-props-fields">
          <InspectorRow label="Name">
            <template #default="{ id }"><BaseInput :id="id" size="xs" variant="soft" :model-value="name" @change="rename(name, $event)" /></template>
          </InspectorRow>
          <InspectorRow label="Description">
            <template #default="{ id }">
              <BaseInput
                :id="id"
                size="xs"
                variant="soft"
                placeholder="What a widget gives it"
                :model-value="declared.description ?? ''"
                @change="set(name, { description: typed($event).trim() })"
              />
            </template>
          </InspectorRow>
          <InspectorRow label="Type">
            <BaseSelect
              size="xs"
              variant="soft"
              :items="PROP_TYPES"
              :model-value="declared.type"
              aria-label="Type"
              @update:model-value="set(name, { type: $event as ComponentProp['type'] })"
            />
          </InspectorRow>
          <InspectorRow v-if="declared.type === 'enum'" label="Options">
            <template #default="{ id }">
              <BaseInput
                :id="id"
                size="xs"
                variant="soft"
                placeholder="a, b, c"
                :model-value="(declared.options ?? []).join(', ')"
                @change="
                  set(name, {
                    options: typed($event)
                      .split(',')
                      .map((each) => each.trim())
                      .filter(Boolean),
                  })
                "
              />
            </template>
          </InspectorRow>
          <InspectorRow v-if="declared.type !== 'action'" label="Default">
            <template #default="{ id }">
              <BaseSwitch
                v-if="declared.type === 'boolean'"
                :id="id"
                size="sm"
                :model-value="declared.default === true"
                @update:model-value="set(name, { default: $event === true })"
              />
              <BaseInput
                v-else
                :id="id"
                size="xs"
                variant="soft"
                :model-value="defaultText(declared.default)"
                @change="set(name, { default: readDefault(declared.type, typed($event)) })"
              />
            </template>
          </InspectorRow>
          <InspectorRow
            v-if="declared.type !== 'action'"
            label="Example"
            :changed="declared.example !== undefined"
            reset-label="Draw it with the default"
            @reset="set(name, { example: undefined })"
          >
            <template #default="{ id }">
              <BaseSwitch
                v-if="declared.type === 'boolean'"
                :id="id"
                size="sm"
                :model-value="(declared.example ?? declared.default) === true"
                @update:model-value="set(name, { example: $event === true })"
              />
              <BaseInput
                v-else
                :id="id"
                size="xs"
                variant="soft"
                placeholder="The default"
                :model-value="defaultText(declared.example)"
                @change="set(name, { example: readDefault(declared.type, typed($event)) })"
              />
            </template>
          </InspectorRow>
          <InspectorRow label="Required">
            <template #default="{ id }"
              ><BaseSwitch :id="id" size="sm" :model-value="!!declared.required" @update:model-value="set(name, { required: $event === true })"
            /></template>
          </InspectorRow>
        </div>
      </EditorSection>
      <BaseButton
        class="component-props-add"
        label="Add a prop"
        icon="i-lucide-plus"
        size="xs"
        color="neutral"
        variant="soft"
        @click="editor.apply((draft) => void addProp(draft))"
      />
    </div>
  </BarPopover>
</template>

<style scoped>
.component-props,
.component-props-fields {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.component-props {
  max-height: 60vh;
  overflow-y: auto;
}

.component-props-add {
  align-self: flex-start;
}
</style>
