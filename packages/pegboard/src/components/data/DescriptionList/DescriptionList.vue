<script setup lang="ts">
import type { DescriptionListItem, DescriptionListProps } from './scripts/DescriptionList.types'

withDefaults(defineProps<DescriptionListProps>(), { orientation: 'horizontal' })
defineSlots<{ value?: (props: { item: DescriptionListItem; index: number }) => unknown }>()
</script>

<template>
  <dl data-slot="root" :class="['description-list', ui?.root]" :data-orientation="orientation">
    <div v-for="(item, index) in items" :key="index" data-slot="item" :class="['description-list-item', ui?.item]">
      <dt data-slot="label" :class="['description-list-label', ui?.label]">{{ item.label }}</dt>
      <dd data-slot="value" :class="['description-list-value', ui?.value]">
        <slot name="value" :item="item" :index="index">{{ item.value }}</slot>
      </dd>
    </div>
  </dl>
</template>

<style scoped src="./styles/DescriptionList.css"></style>
