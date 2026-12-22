<script setup lang="ts">
import { useGoTo } from '../../../composables/useGoTo'
import type { ProseProps } from './scripts/Prose.types'

withDefaults(defineProps<ProseProps>(), { html: undefined, as: 'div' })
const { followLink } = useGoTo()
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -- a page's Markdown, made into HTML by the app as it's built. -->
  <component :is="as" v-if="html !== undefined" data-slot="root" :class="['prose', ui?.root]" @click="followLink" v-html="html" />
  <component :is="as" v-else data-slot="root" :class="['prose', ui?.root]" @click="followLink"><slot /></component>
</template>

<style src="./styles/Prose.content.css"></style>
