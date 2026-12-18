<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, BaseIcon, Entrance } from '@curlytail/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const shown = ref(0)
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="A page’s top, coming in">
      <div :key="shown" class="entrance-demo">
        <Entrance motion="pop" class="entrance-demo-mark"><BaseIcon name="i-lucide-sparkles" /></Entrance>
        <Entrance as="h2" class="entrance-demo-title">Morning</Entrance>
        <Entrance as="p" :delay="300" class="entrance-demo-line">Pick up where you left off, or start a library.</Entrance>
      </div>
    </SpecimenRow>
    <BaseButton label="Again" icon="i-lucide-rotate-ccw" color="neutral" variant="soft" @click="shown++" />
  </SpecimenSheet>
</template>

<style scoped>
.entrance-demo {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
.entrance-demo-mark {
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  margin-bottom: 1rem;
  place-items: center;
}
.entrance-demo-mark > * {
  width: 100%;
  height: 100%;
}
.entrance-demo-title {
  font-size: 2.5rem;
  font-weight: 800;
  letter-spacing: -0.035em;
  line-height: 3rem;
}
.entrance-demo-line {
  margin-top: 0.375rem;
  color: var(--editor-text-muted);
  font-size: 0.875rem;
}
</style>
