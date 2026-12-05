<script lang="ts">
import { shallowRef } from 'vue'
import { keepLibrary, sigil } from '@munsonlabs/sigil'
import { LUCIDE, lucideLibrary } from './scripts/lucideLibrary'

keepLibrary(LUCIDE, lucideLibrary)

const libraries = shallowRef(sigil.libraries)
sigil.subscribe(() => {
  if (sigil.libraries.join() !== libraries.value.join()) libraries.value = sigil.libraries
})
</script>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { watchIcon, type ResolvedIcon } from '@munsonlabs/sigil'
import { iconName } from './scripts/iconName'
import { svgParts } from './scripts/svgParts'
import type { BaseIconProps } from './scripts/BaseIcon.types'

const props = defineProps<BaseIconProps>()

const query = computed(() => iconName(props.name, libraries.value))
const icon = shallowRef<ResolvedIcon>()
watch(
  () => [query.value.icon, query.value.library] as const,
  ([name, library], _, onCleanup) => onCleanup(watchIcon(name, { library }, (resolved) => (icon.value = resolved))),
  { immediate: true },
)

const svg = computed(() => (icon.value?.html === undefined ? undefined : svgParts(icon.value.html)))
const contents = computed(() => (icon.value?.html === undefined ? { textContent: icon.value?.text ?? '' } : { innerHTML: icon.value.html }))
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -- an icon's SVG, from a library registered with sigil. -->
  <svg v-if="svg" v-bind="svg.attributes" class="base-icon" aria-hidden="true" v-html="svg.body" />
  <component :is="icon.tag" v-else-if="icon" v-bind="contents" :class="['base-icon', icon.className]" aria-hidden="true" />
  <svg v-else class="base-icon" aria-hidden="true" />
</template>

<style scoped src="./styles/BaseIcon.css"></style>
