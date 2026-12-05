<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { BaseButton, BaseProgress, BaseSpinner, type BaseColour, type BaseSize } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const COLOURS: BaseColour[] = ['neutral', 'primary', 'success', 'warning', 'error', 'info']
const SIZES: BaseSize[] = ['xs', 'sm', 'md', 'lg', 'xl']

const uploaded = ref(30)
let timer: ReturnType<typeof setInterval> | undefined

function upload() {
  clearInterval(timer)
  uploaded.value = 0
  timer = setInterval(() => {
    uploaded.value = Math.min(100, uploaded.value + 10)
    if (uploaded.value === 100) clearInterval(timer)
  }, 300)
}
onBeforeUnmount(() => clearInterval(timer))

const named = (value: string) => value[0].toUpperCase() + value.slice(1)
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Working: how far it has got">
      <div class="progress-demo-upload">
        <BaseProgress :value="uploaded" label="Uploading the picture" class="progress-demo-wide" />
        <span class="progress-demo-value">{{ uploaded }}%</span>
        <BaseButton label="Upload again" color="neutral" variant="outline" size="sm" @click="upload" />
      </div>
    </SpecimenRow>

    <SpecimenRow label="Bars: colours">
      <SpecimenItem v-for="colour in COLOURS" :key="colour" :label="named(colour)">
        <BaseProgress :value="60" :color="colour" :label="`Progress, ${colour}`" class="progress-demo-bar" />
      </SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="Bars: sizes" :items="SIZES">
      <template #item="{ item }"><BaseProgress :value="60" :size="item" :label="`Progress, ${item}`" class="progress-demo-bar" /></template>
    </SpecimenRow>

    <SpecimenRow label="Bars: states">
      <SpecimenItem label="Not started"><BaseProgress :value="0" label="Waiting" class="progress-demo-bar" /></SpecimenItem>
      <SpecimenItem label="Not known"><BaseProgress :value="null" color="neutral" label="Publishing" class="progress-demo-bar" /></SpecimenItem>
      <SpecimenItem label="Three of four"
        ><BaseProgress :value="3" :max="4" color="success" label="Steps done" class="progress-demo-bar"
      /></SpecimenItem>
      <SpecimenItem label="Done"><BaseProgress :value="100" color="success" label="Uploaded" class="progress-demo-bar" /></SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="Spinners: sizes" :items="SIZES">
      <template #item="{ item }"><BaseSpinner :size="item" /></template>
    </SpecimenRow>

    <SpecimenRow label="Spinners: colours">
      <SpecimenItem v-for="colour in COLOURS" :key="colour" :label="named(colour)"><BaseSpinner :color="colour" /></SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.progress-demo-upload {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.progress-demo-wide {
  width: 16rem;
}
.progress-demo-bar {
  width: 5rem;
}
.progress-demo-value {
  min-width: 2.5rem;
  color: var(--editor-text-muted);
  font-size: 0.75rem;
  text-align: end;
}
</style>
