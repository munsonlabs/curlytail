<script setup lang="ts">
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import { fillLabel, useLabels } from '../../../composables/useLabels'
import type { SaveProblemProps } from './scripts/SaveProblem.types'

withDefaults(defineProps<SaveProblemProps>(), {
  error: '',
})
const labels = useLabels()
const reload = () => location.reload()
</script>

<template>
  <div v-if="conflict || error" data-slot="root" :class="['save-problem', ui?.root]" role="alert">
    <BaseIcon :name="conflict ? 'i-lucide-users' : 'i-lucide-cloud-off'" data-slot="icon" :class="['save-problem-icon', ui?.icon]" />
    <p data-slot="text" :class="['save-problem-text', ui?.text]">
      {{
        conflict ? fillLabel(labels.saveProblemConflict, { what: what ?? labels.saveProblemWhat }) : fillLabel(labels.saveProblemFailed, { error })
      }}
    </p>
    <BaseButton v-if="conflict" :label="labels.reload" icon="i-lucide-rotate-cw" size="xs" color="neutral" :class="ui?.reload" @click="reload" />
  </div>
</template>

<style scoped src="./styles/SaveProblem.css"></style>
