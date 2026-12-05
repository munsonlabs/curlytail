<script setup lang="ts" generic="Item extends string">
import SpecimenItem from '../SpecimenItem/SpecimenItem.vue'

/**
 * A labelled row of parts, each named under it: one for each of `items`, drawn by the `item` slot (the sizes, `xs` to
 * `xl`), or the `SpecimenItem`s in its default slot (the states: Disabled, Loading).
 */
withDefaults(defineProps<{ label: string; items?: Item[] }>(), { items: () => [] })
defineSlots<{ item?(props: { item: Item }): unknown; default?(): unknown }>()
</script>

<template>
  <figure class="specimen-row">
    <figcaption class="editor-label">{{ label }}</figcaption>
    <div class="specimen-row-items">
      <SpecimenItem v-for="item in items" :key="item" :label="item"><slot name="item" :item="item" /></SpecimenItem>
      <slot />
    </div>
  </figure>
</template>

<style scoped src="./styles/SpecimenRow.css"></style>
