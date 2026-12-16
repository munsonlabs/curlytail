<script setup>
import { fieldValue } from './propsEdit.js'

/** One prop's field, by its type: words, a number, a tick, or one of its options. Emits the value as the prop's type. */
const props = defineProps({
  name: { type: String, required: true },
  prop: { type: Object, required: true },
  value: { type: null, default: undefined },
  bound: { type: String, default: undefined },
})
const emit = defineEmits(['change'])

const change = (raw) => emit('change', fieldValue(props.prop.type, raw))
</script>

<template>
  <label class="prop-field" :data-prop="name">
    <span class="prop-field-name">{{ name }}</span>
    <input v-if="prop.type === 'boolean'" type="checkbox" :checked="value ?? prop.default" @change="emit('change', $event.target.checked)" />
    <select v-else-if="prop.type === 'enum'" :value="value ?? prop.default" @change="change($event.target.value)">
      <option v-for="option in prop.options" :key="option" :value="option">{{ option }}</option>
    </select>
    <input
      v-else
      :type="prop.type === 'number' ? 'number' : 'text'"
      :value="value ?? ''"
      :placeholder="String(prop.default ?? '')"
      @change="change($event.target.value)"
    />
    <small v-if="bound" class="prop-field-bound">Bound to {{ bound }}: this is what shows until it has a value.</small>
  </label>
</template>

<style scoped>
.prop-field {
  display: grid;
  grid-template-columns: 6rem 1fr;
  align-items: center;
  gap: 4px 8px;
}
.prop-field-name {
  color: #52525b;
  font-size: 0.85rem;
}
.prop-field-bound {
  grid-column: 2;
  color: #71717a;
}
</style>
