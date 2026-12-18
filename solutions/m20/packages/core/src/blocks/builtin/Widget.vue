<script>
/**
 * What a Widget block is to the renderer: another of the library's widgets drawn inside this one, the one `widget`
 * names, or naming none the first its data matches. Its `data` is what's bound to it, else the outer widget's.
 */
export const spec = {
  type: 'Widget',
  clickable: true,
  props: {
    widget: { type: 'string', default: '' },
    data: { type: 'object', default: null, accepts: ['object'] },
    variant: { type: 'string', default: '' },
  },
}
</script>

<script setup>
import { computed } from 'vue'
import { injectNesting } from '../../render/nesting.js'

defineOptions({ name: 'CurlytailWidgetBlock' })
const props = defineProps({ widget: { type: String, default: '' }, data: { type: null, default: null }, variant: { type: String, default: '' } })

const nesting = injectNesting()
const widgets = computed(() => nesting?.definitions ?? [])
const named = computed(() => (props.widget ? widgets.value.find((each) => each.id === props.widget) : undefined))
const drawable = computed(() => !!nesting && (props.widget ? !!named.value : widgets.value.length > 0))
</script>

<template>
  <div v-if="drawable" class="w-widget">
    <component
      :is="nesting.component"
      :kit="nesting.kit"
      :definition="named"
      :definitions="nesting.definitions"
      :data="data ?? nesting.data"
      :context="nesting.context"
      :variant="variant || undefined"
      :theme="nesting.theme"
      :scheme="nesting.scheme"
    />
  </div>
</template>

<style>
.w-widget {
  min-width: 0;
}
</style>
