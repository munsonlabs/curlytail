<script setup lang="ts">
import { computed } from 'vue'
import { AvatarFallback, AvatarImage, AvatarRoot } from 'reka-ui'
import BaseIcon from '../BaseIcon/BaseIcon.vue'
import { initials } from './scripts/initials'
import type { BaseAvatarProps } from './scripts/BaseAvatar.types'

const props = withDefaults(defineProps<BaseAvatarProps>(), { icon: 'i-lucide-user', size: 'md' })
const letters = computed(() => props.text ?? (props.alt ? initials(props.alt) : ''))
</script>

<template>
  <AvatarRoot
    data-slot="root"
    :class="['base-avatar', ui?.root]"
    :data-size="size"
    :role="alt ? 'img' : undefined"
    :aria-label="alt"
    :aria-hidden="alt ? undefined : 'true'"
  >
    <AvatarImage v-if="src" :src="src" alt="" data-slot="image" :class="['base-avatar-image', ui?.image]" />
    <AvatarFallback data-slot="fallback" :class="['base-avatar-fallback', ui?.fallback]" :delay-ms="src ? 300 : undefined">
      <span v-if="letters" aria-hidden="true">{{ letters }}</span>
      <BaseIcon v-else :name="icon" data-slot="icon" :class="['base-avatar-icon', ui?.icon]" />
    </AvatarFallback>
  </AvatarRoot>
</template>

<style scoped src="./styles/BaseAvatar.css"></style>
