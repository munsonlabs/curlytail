<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { useIntersectionObserver } from '@vueuse/core'
import { BaseIcon } from '@munsonlabs/pegboard'
import type { Entry } from '../../lib/catalogue'
import { hrefTo } from '../../lib/route'

const props = defineProps<{ entry: Entry }>()

// Its own preview, or its demo made small; a demo drawn edge to edge, or listening for keys, only if it has a preview.
const preview = computed(() => props.entry.preview ?? (props.entry.full || props.entry.ownsKeys ? undefined : props.entry.demo))

// Drawn the first time it scrolls near, and kept.
const stage = useTemplateRef('stage')
const seen = ref(false)
const { stop } = useIntersectionObserver(
  stage,
  ([first]) => {
    if (!first?.isIntersecting) return
    seen.value = true
    stop()
  },
  { rootMargin: '200px' },
)
</script>

<template>
  <a :href="hrefTo(entry.id)" class="part-card">
    <div ref="stage" class="part-card-stage" inert aria-hidden="true">
      <div v-if="preview && seen" class="part-card-preview">
        <component :is="preview" />
      </div>
      <BaseIcon v-else-if="!preview" :name="entry.groupIcon" class="part-card-icon" />
    </div>
    <span class="part-card-name">{{ entry.name }}</span>
    <span class="part-card-text">{{ entry.description.replaceAll('`', '') }}</span>
  </a>
</template>

<style scoped src="./styles/PartCard.css"></style>
