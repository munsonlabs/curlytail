<script setup lang="ts">
import { SiteIcon } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const SOURCES = [
  { name: 'The Harbour Times', address: 'harbourtimes.example', icon: '/pictures/mark.svg' },
  { name: 'Northern Lights', address: 'northernlights.example', icon: '/pictures/logo.svg' },
  { name: 'A site not given', address: 'No address yet', icon: undefined },
]
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="States">
      <SpecimenItem label="Its icon"><SiteIcon src="/pictures/mark.svg" class="site-icon-demo-large" /></SpecimenItem>
      <SpecimenItem label="No site"><SiteIcon class="site-icon-demo-large" /></SpecimenItem>
      <SpecimenItem label="Another icon in its place"><SiteIcon icon="i-lucide-house" class="site-icon-demo-large" /></SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="Beside a site's name">
      <ul class="site-icon-demo-list">
        <li v-for="source in SOURCES" :key="source.name" class="site-icon-demo-row">
          <SiteIcon :src="source.icon" class="site-icon-demo-icon" />
          <span class="site-icon-demo-name">{{ source.name }}</span>
          <span class="site-icon-demo-address">{{ source.address }}</span>
        </li>
      </ul>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.site-icon-demo-large {
  width: 2rem;
  height: 2rem;
  color: var(--editor-text-muted);
}
.site-icon-demo-list {
  display: grid;
  gap: 0.625rem;
  font-size: 0.875rem;
}
.site-icon-demo-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.site-icon-demo-icon {
  width: 1rem;
  height: 1rem;
  color: var(--editor-text-muted);
}
.site-icon-demo-name {
  font-weight: 500;
}
.site-icon-demo-address {
  color: var(--editor-text-muted);
}
</style>
