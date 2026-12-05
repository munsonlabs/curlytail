<script setup lang="ts">
import { reactive } from 'vue'
import BaseButton from '../../../../components/base/BaseButton/BaseButton.vue'
import BaseIcon from '../../../../components/base/BaseIcon/BaseIcon.vue'
import BasePopover from '../../../../components/base/BasePopover/BasePopover.vue'
import { fillLabel, useLabels } from '../../../../composables/useLabels'
import type { TourCardProps } from './scripts/TourCard.types'

const props = defineProps<TourCardProps>()
const tour = reactive(props.tour)
const labels = useLabels()
</script>

<template>
  <BasePopover
    :open="tour.open"
    :reference="tour.reference"
    :dismissible="false"
    :modal="false"
    :content="{ side: tour.current?.side ?? 'bottom', sideOffset: 14, collisionPadding: 16, 'aria-label': tour.current?.title }"
  >
    <template #content>
      <div v-if="tour.current" data-slot="root" :class="['tour-card', ui?.root]" aria-live="polite">
        <div data-slot="head" :class="['tour-card-head', ui?.head]">
          <BaseIcon name="i-lucide-sparkles" class="tour-card-icon" />
          {{ fillLabel(labels.tourCardProgress, { step: String(tour.index + 1), total: String(tour.total) }) }}
          <BaseButton
            icon="i-lucide-x"
            size="xs"
            color="neutral"
            variant="ghost"
            class="tour-card-close"
            :aria-label="labels.tourCardEnd"
            @click="tour.finish"
          />
        </div>
        <h3 data-slot="title" :class="['tour-card-title', ui?.title]">{{ tour.current.title }}</h3>
        <p data-slot="body" :class="['tour-card-body', ui?.body]">{{ tour.current.body }}</p>
        <ul v-if="tour.current.tips?.length" data-slot="tips" :class="['tour-card-tips', ui?.tips]">
          <li v-for="tip in tour.current.tips" :key="tip" class="tour-card-tip">
            <BaseIcon name="i-lucide-corner-down-right" class="tour-card-tip-icon" />
            {{ tip }}
          </li>
        </ul>
        <div data-slot="progress" :class="['tour-card-progress', ui?.progress]">
          <div class="tour-card-progress-bar" :style="{ width: `${((tour.index + 1) / tour.total) * 100}%` }" />
        </div>
        <div data-slot="foot" :class="['tour-card-foot', ui?.foot]">
          <BaseButton v-if="tour.hasNext" :label="labels.skip" size="xs" color="neutral" variant="link" @click="tour.finish" />
          <div class="tour-card-steps">
            <BaseButton v-if="tour.hasPrev" :label="labels.back" size="xs" color="neutral" variant="soft" @click="tour.prev" />
            <BaseButton
              v-if="tour.hasNext"
              :label="labels.next"
              trailing-icon="i-lucide-arrow-right"
              :ui="{ trailingIcon: 'editor-directional' }"
              size="xs"
              @click="tour.next"
            />
            <BaseButton v-else :label="finishLabel ?? labels.done" size="xs" @click="tour.finish" />
          </div>
        </div>
      </div>
    </template>
  </BasePopover>
</template>

<style scoped src="./styles/TourCard.css"></style>
