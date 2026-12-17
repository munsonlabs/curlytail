<script lang="ts">
import type { BlockSpec } from '../../types'

export const spec = {
  type: 'Widget',
  container: false,
  clickable: true,
  props: {
    widget: { type: 'string', default: '' },
    data: { type: 'object', default: null, accepts: ['object'] },
    variant: { type: 'string', default: '' },
  },
} satisfies BlockSpec
</script>

<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { isComponent } from '../../components/componentSpec'
import { injectNesting } from '../../render/nesting'
import { blockProps, isBlank, toText } from './shared'

defineOptions({ name: 'CurlytailNestedWidget' })
const props = defineProps(blockProps(spec))

const nesting = injectNesting()
// Components are drawn as blocks, never as widgets of their own.
const widgets = computed(() => (nesting?.definitions ?? []).filter((definition) => !isComponent(definition)))
const named = computed(() => (isBlank(props.widget) ? undefined : widgets.value.find((widget) => widget.id === props.widget)))
// Given no data, it draws what the widget around it draws.
const data = computed(() => props.data ?? nesting?.data)
watchEffect(() => {
  if (!nesting || isBlank(props.widget) || named.value) return
  nesting.kit.library?.load(toText(props.widget)).catch(() => undefined)
})
const drawable = computed(() => !!nesting && (isBlank(props.widget) ? widgets.value.length > 0 : !!named.value))
</script>

<template>
  <div v-if="drawable" class="w-widget">
    <component
      :is="nesting!.component"
      :kit="nesting!.kit"
      :definition="named"
      :definitions="nesting!.definitions"
      :data="data"
      :context="nesting!.context"
      :variant="isBlank(props.variant) ? undefined : toText(props.variant)"
      :theme="nesting!.theme"
      :scheme="nesting!.scheme"
    />
  </div>
</template>

<style>
.w-widget {
  min-width: 0;
}
</style>
