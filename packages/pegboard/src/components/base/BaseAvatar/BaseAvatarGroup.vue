<script setup lang="ts">
import { computed } from 'vue'
import BaseAvatar from './BaseAvatar.vue'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import type { BaseAvatarGroupProps } from './scripts/BaseAvatar.types'

const props = withDefaults(defineProps<BaseAvatarGroupProps>(), { size: 'md' })

const labels = useLabels()
const shown = computed(() => (props.max === undefined ? props.items : props.items.slice(0, props.max)))
const hidden = computed(() => props.items.length - shown.value.length)
const moreName = computed(() => fillLabel(labels.value.avatarGroupMore, { count: String(hidden.value) }))
</script>

<template>
  <div data-slot="root" :class="['base-avatar-group', ui?.root]" :data-size="size">
    <BaseAvatar
      v-for="(avatar, index) in shown"
      :key="index"
      v-bind="avatar"
      :size="size"
      data-slot="item"
      :class="['base-avatar-group-item', ui?.item]"
    />
    <BaseAvatar
      v-if="hidden > 0"
      :text="`+${hidden}`"
      :alt="moreName"
      :size="size"
      data-slot="more"
      :class="['base-avatar-group-item', 'base-avatar-group-more', ui?.more]"
    />
  </div>
</template>

<style scoped src="./styles/BaseAvatarGroup.css"></style>
