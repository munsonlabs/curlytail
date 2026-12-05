<script setup lang="ts">
import { computed, ref } from 'vue'
import BaseIcon from '../BaseIcon/BaseIcon.vue'
import { faviconOf } from './scripts/faviconOf'
import type { SiteIconProps } from './scripts/SiteIcon.types'

const props = withDefaults(defineProps<SiteIconProps>(), { icon: 'i-lucide-globe' })
const address = computed(() => props.src ?? (props.url ? faviconOf(props.url) : undefined))
const failed = ref<string>()
</script>

<template>
  <img
    v-if="address && failed !== address"
    :key="address"
    :src="address"
    alt=""
    data-slot="root"
    :class="['site-icon', ui?.root]"
    @error="failed = address"
  />
  <BaseIcon v-else :name="icon" data-slot="root" :class="['site-icon', ui?.root]" />
</template>

<style scoped src="./styles/SiteIcon.css"></style>
