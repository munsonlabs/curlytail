<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { type Face, faceProblem } from '@curlytail/sdk/api'
import { BaseButton, BaseInput, BaseSelect, BaseTooltip } from '@curlytail/pegboard'

const props = defineProps<{ face: Face; busy?: boolean }>()
const emit = defineEmits<{ change: [face: Face]; remove: [] }>()

const typed = ref({ family: '', weight: '', style: '' })
watch(
  () => props.face,
  ({ family, weight, style }) => (typed.value = { family, weight, style }),
  { immediate: true },
)
const STYLES = ['normal', 'italic', 'oblique']
const problem = computed(() => faceProblem(typed.value))
const changed = computed(() => (['family', 'weight', 'style'] as const).some((key) => typed.value[key] !== props.face[key]))

function save() {
  if (problem.value || !changed.value) return
  emit('change', { ...props.face, ...typed.value, family: typed.value.family.trim() })
}
</script>

<template>
  <li class="font-face">
    <div class="font-face-fields">
      <BaseInput
        v-model="typed.family"
        size="sm"
        aria-label="Family"
        :style="{ fontFamily: `'${face.family}'`, fontWeight: face.weight.split(' ')[0], fontStyle: face.style }"
        @change="save"
        @keydown.enter="save"
      />
      <BaseInput v-model="typed.weight" size="sm" aria-label="Weight" @change="save" @keydown.enter="save" />
      <BaseSelect v-model="typed.style" :items="STYLES" size="sm" aria-label="Style" @update:model-value="save" />
      <BaseTooltip text="Take this file away">
        <BaseButton
          icon="i-lucide-x"
          size="xs"
          color="neutral"
          variant="ghost"
          :aria-label="`Remove ${face.family} ${face.weight} ${face.style}`"
          :disabled="busy"
          @click="emit('remove')"
        />
      </BaseTooltip>
    </div>
    <p v-if="problem" class="font-face-problem">{{ problem }}</p>
  </li>
</template>

<style scoped>
.font-face {
  display: grid;
  gap: 0.125rem;
}
.font-face-fields {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 4.5rem 5.5rem auto;
  gap: 0.25rem;
  align-items: center;
}
.font-face-problem {
  font-size: 0.625rem;
  color: var(--editor-error);
}
</style>
