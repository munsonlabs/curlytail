<script setup lang="ts">
import { computed } from 'vue'
import { TabsContent, TabsIndicator, TabsList, TabsRoot, TabsTrigger } from 'reka-ui'
import BaseIcon from '../BaseIcon/BaseIcon.vue'
import type { BaseTabsItem, BaseTabsProps } from './scripts/BaseTabs.types'

const props = withDefaults(defineProps<BaseTabsProps>(), { color: 'primary', variant: 'pill', orientation: 'horizontal', size: 'md', content: true })
const value = defineModel<string>()
defineSlots<Record<string, (props: { item: BaseTabsItem }) => unknown>>()

const chosen = computed({
  get: () => value.value ?? props.items.find((item) => !item.disabled)?.value,
  set: (next) => (value.value = next),
})
</script>

<template>
  <TabsRoot
    v-model="chosen"
    :orientation="orientation"
    data-slot="root"
    :class="['base-tabs', ui?.root]"
    :data-color="color"
    :data-variant="variant"
    :data-size="size"
  >
    <TabsList :aria-label="label" data-slot="list" :class="['base-tabs-list', ui?.list]">
      <TabsIndicator data-slot="indicator" :class="['base-tabs-indicator', ui?.indicator]" />
      <TabsTrigger
        v-for="item in items"
        :key="item.value"
        :value="item.value"
        :disabled="item.disabled"
        data-slot="trigger"
        :class="['base-tabs-trigger', ui?.trigger]"
      >
        <BaseIcon v-if="item.icon" :name="item.icon" data-slot="leadingIcon" :class="['base-tabs-icon', ui?.leadingIcon]" />
        <span data-slot="label" :class="['base-tabs-label', ui?.label]">{{ item.label }}</span>
      </TabsTrigger>
    </TabsList>
    <TabsContent
      v-for="item in content ? items : []"
      :key="item.value"
      :value="item.value"
      data-slot="content"
      :class="['base-tabs-content', ui?.content]"
    >
      <slot :name="item.value" :item="item">
        <slot name="content" :item="item" />
      </slot>
    </TabsContent>
  </TabsRoot>
</template>

<style scoped src="./styles/BaseTabs.css"></style>
