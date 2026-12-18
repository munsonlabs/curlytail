<script setup lang="ts">
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import { useRouteLink } from '../../../composables/useRouteLink'
import type { AddCardProps } from './scripts/AddCard.types'

const props = withDefaults(defineProps<AddCardProps>(), { icon: 'i-lucide-plus' })
const link = useRouteLink(
  () => props.to,
  () => undefined,
)
</script>

<template>
  <component
    :is="to !== undefined ? 'a' : 'button'"
    :type="to !== undefined ? undefined : 'button'"
    :href="to !== undefined ? link.href.value : undefined"
    data-slot="root"
    :class="['add-card', ui?.root]"
    @click="link.navigate"
  >
    <BaseIcon :name="icon" data-slot="icon" :class="['add-card-icon', ui?.icon]" />
    <span data-slot="label" :class="['add-card-label', ui?.label]">{{ label }}</span>
    <span v-if="description" data-slot="description" :class="['add-card-description', ui?.description]">{{ description }}</span>
  </component>
</template>

<style scoped src="./styles/AddCard.css"></style>
