<script setup lang="ts">
import { computed } from 'vue'
import BaseSkeleton from '../../base/BaseSkeleton/BaseSkeleton.vue'
import Entrance from '../Entrance/Entrance.vue'
import { glideName } from '../../../utils/pageTransitions'
import type { PageHeroProps, PageHeroSlots } from './scripts/PageHero.types'

const props = defineProps<PageHeroProps>()
const slots = defineSlots<PageHeroSlots>()
// Its words rise in after its mark, unless they're simply there: still, or standing in while the page loads.
const rises = computed(() => !props.still && !props.loading)
const titleIs = computed(() => (rises.value ? Entrance : 'h1'))
const descriptionIs = computed(() => (rises.value ? Entrance : 'p'))
</script>

<template>
  <section data-slot="root" :class="['page-hero', ui?.root]" :aria-busy="loading || undefined">
    <BaseSkeleton v-if="loading && !markless" data-slot="mark" :class="['page-hero-mark', 'page-hero-mark-loading', ui?.mark]" />
    <Entrance v-else-if="!loading && slots.mark" motion="pop" data-slot="mark" :class="['page-hero-mark', ui?.mark]"><slot name="mark" /></Entrance>
    <component
      :is="titleIs"
      v-bind="rises ? { as: 'h1' } : {}"
      data-slot="title"
      :class="['page-hero-title', ui?.title]"
      :style="glide ? glideName(glide) : undefined"
    >
      <slot name="title">{{ title }}</slot>
    </component>
    <component
      :is="descriptionIs"
      v-if="description || slots.description"
      v-bind="rises ? { as: 'p', delay: 300 } : {}"
      data-slot="description"
      :class="['page-hero-description', ui?.description]"
    >
      <slot name="description">{{ description }}</slot>
    </component>
    <div v-if="slots.below" data-slot="below" :class="['page-hero-below', ui?.below]"><slot name="below" /></div>
  </section>
</template>

<style scoped src="./styles/PageHero.css"></style>
