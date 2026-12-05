<script setup lang="ts">
import { ref } from 'vue'
import { BaseIcon, IconPicker, IconTile } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const ICONS = [
  { name: 'star', tags: ['favourite', 'rating'], mark: 'primary', markLabel: 'Your own' },
  { name: 'house', tags: ['home'] },
  { name: 'heart', tags: ['like', 'love'] },
  { name: 'sun', tags: ['light', 'day'] },
  { name: 'moon', tags: ['dark', 'night'] },
  { name: 'cloud', tags: ['weather'] },
  { name: 'bell', tags: ['notification'] },
  { name: 'bookmark', tags: ['save'] },
  { name: 'camera', tags: ['photo'] },
  { name: 'calendar', tags: ['date'] },
  { name: 'map-pin', tags: ['location', 'place'] },
  { name: 'search', tags: ['find'] },
  { name: 'settings', tags: ['cog', 'preferences'] },
  { name: 'share', tags: ['send'] },
  { name: 'user', tags: ['person', 'account'] },
]
const ICON_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const icon = ref('star')
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Search by name or tag, or type a name">
      <IconPicker
        v-model="icon"
        :icons="ICONS"
        :typed-name="ICON_NAME"
        placeholder="star"
        note="Any Lucide name can be typed in, too."
        class="icon-picker-demo-picker"
      >
        <template #glyph="{ icon: name }"><BaseIcon :name="`i-lucide-${name}`" /></template>
      </IconPicker>
      <code class="icon-picker-demo-value">{{ icon }}</code>
    </SpecimenRow>
    <SpecimenRow label="IconTile">
      <SpecimenItem label="Default">
        <IconTile class="icon-picker-demo-tile" name="bell" icon="i-lucide-bell" />
      </SpecimenItem>
      <SpecimenItem label="Selected">
        <IconTile class="icon-picker-demo-tile" name="house" icon="i-lucide-house" selected />
      </SpecimenItem>
      <SpecimenItem label="Marked">
        <IconTile class="icon-picker-demo-tile" name="star" icon="i-lucide-star" mark="warning" mark-label="Not in this set" />
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.icon-picker-demo-picker {
  width: 18rem;
  max-width: 100%;
}
.icon-picker-demo-value {
  font-size: 0.6875rem;
  color: var(--editor-text-muted);
}
.icon-picker-demo-tile {
  width: 3.5rem;
}
</style>
