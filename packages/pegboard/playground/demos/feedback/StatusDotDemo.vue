<script setup lang="ts">
import { StatusDot, type BaseColour } from '@curlytail/pegboard'
import { SpecimenGrid, SpecimenRow, SpecimenSheet } from '../../app/specimens'

type Style = 'plain' | 'halo' | 'pulse'

const STYLES: Style[] = ['plain', 'halo', 'pulse']
const COLOURS: BaseColour[] = ['success', 'warning', 'error', 'primary', 'neutral']
const CHANNELS = [
  { name: 'Live', color: 'success', halo: true, state: 'Release 14, since 09:12' },
  { name: 'Preview', color: 'primary', halo: false, state: 'Release 15, waiting to go live' },
  { name: 'Beta', color: 'neutral', halo: false, state: 'Nothing published' },
] as const
</script>

<template>
  <SpecimenSheet>
    <SpecimenGrid label="Colours and styles" :rows="STYLES" :columns="COLOURS">
      <template #default="{ row, column }">
        <StatusDot :color="column" :halo="row === 'halo'" :pulse="row === 'pulse'" :label="`${column}, ${row}`" />
      </template>
    </SpecimenGrid>

    <SpecimenRow label="Beside the words that say it">
      <ul class="status-dot-demo-list">
        <li v-for="channel in CHANNELS" :key="channel.name" class="status-dot-demo-row">
          <StatusDot :color="channel.color" :halo="channel.halo" />
          <span class="status-dot-demo-name">{{ channel.name }}</span>
          <span class="status-dot-demo-state">{{ channel.state }}</span>
        </li>
      </ul>
    </SpecimenRow>

    <SpecimenRow label="With its words">
      <StatusDot color="success" halo>r14</StatusDot>
      <StatusDot color="primary">Preview</StatusDot>
      <StatusDot color="error">Didn’t load</StatusDot>
      <StatusDot>Not live</StatusDot>
    </SpecimenRow>

    <SpecimenRow label="Alone, labelled">
      <StatusDot color="success" pulse label="Connected" />
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.status-dot-demo-list {
  display: grid;
  gap: 0.5rem;
  font-size: 0.875rem;
}
.status-dot-demo-row {
  display: flex;
  align-items: center;
  gap: 0.625rem;
}
.status-dot-demo-name {
  font-weight: 500;
}
.status-dot-demo-state {
  color: var(--editor-text-muted);
}
</style>
