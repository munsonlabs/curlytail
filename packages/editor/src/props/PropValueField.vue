<script setup lang="ts">
import type { PropSpec } from '@curlytail/core'
import { BaseBadge, BaseInput, BaseSelect, BaseSwitch, InspectorRow, NumberField } from '@curlytail/pegboard'
import '../editorIcons'
import LibraryIconPicker from '../icons/LibraryIconPicker.vue'
import IconSetSelect from '../icons/IconSetSelect.vue'
import LibraryImagePicker from '../images/LibraryImagePicker.vue'
import { fieldValue } from './propsEdit'

const props = defineProps<{
  name: string
  prop: PropSpec
  value?: unknown
  bound?: string
  picker?: 'icon' | 'icon-set' | 'image'
  iconSet?: string
  readOnly?: boolean
}>()
const emit = defineEmits<{ change: [value: unknown] }>()

const changeText = (event: Event) => emit('change', fieldValue(props.prop.type, (event.target as HTMLInputElement).value))
const changeNumber = (value: string | number) => emit('change', fieldValue('number', String(value)))
const placeholder = () => String(props.prop.default ?? '')
</script>

<template>
  <InspectorRow class="prop-field" :data-prop="name" :label="name" :top="Boolean(bound)">
    <template #default="{ id }">
      <BaseSwitch
        v-if="prop.type === 'boolean'"
        :id="id"
        size="sm"
        :model-value="Boolean(value ?? prop.default)"
        @update:model-value="emit('change', $event)"
      />
      <BaseSelect
        v-else-if="prop.type === 'enum'"
        :id="id"
        size="xs"
        variant="soft"
        :items="[...(prop.options ?? [])]"
        :model-value="(value ?? prop.default) as string | undefined"
        @update:model-value="emit('change', $event)"
      />
      <div v-else-if="bound" class="prop-field-bound">
        <BaseBadge
          class="prop-field-binding"
          icon="i-lucide-link"
          :label="bound"
          color="primary"
          variant="soft"
          size="sm"
          :title="`${name} comes from ${bound}`"
        />
        <BaseInput
          v-if="!readOnly"
          :id="id"
          :ui="{ root: 'prop-field-fallback-box', base: 'prop-field-fallback' }"
          size="xs"
          variant="soft"
          :type="prop.type === 'number' ? 'number' : 'text'"
          :model-value="String(value ?? '')"
          :placeholder="placeholder() || 'Until it has a value'"
          :aria-label="`${name} until ${bound} has a value`"
          @change="changeText"
        />
      </div>
      <NumberField
        v-else-if="prop.type === 'number'"
        label="#"
        :name="name"
        :model-value="(value as number | undefined) ?? ''"
        :placeholder="placeholder()"
        @update:model-value="changeNumber"
      />
      <LibraryIconPicker
        v-else-if="picker === 'icon'"
        :label="name"
        :model-value="String(value ?? '')"
        :placeholder="placeholder()"
        :base="iconSet"
        @change="emit('change', $event || undefined)"
      />
      <IconSetSelect v-else-if="picker === 'icon-set'" :id="id" :label="name" :model-value="String(value ?? '')" @change="emit('change', $event)" />
      <div v-else class="prop-field-text">
        <LibraryImagePicker v-if="picker === 'image'" :model-value="String(value ?? '')" @change="emit('change', $event || undefined)" />
        <BaseInput :id="id" size="xs" variant="soft" :model-value="String(value ?? '')" :placeholder="placeholder()" @change="changeText" />
      </div>
    </template>
  </InspectorRow>
</template>

<style scoped>
.prop-field-bound {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  align-items: flex-start;
  min-width: 0;
}

.prop-field-text {
  display: flex;
  gap: 0.25rem;
  align-items: center;
  min-width: 0;
}

.prop-field-fallback-box {
  align-self: stretch;
}
</style>
