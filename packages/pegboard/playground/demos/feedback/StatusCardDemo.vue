<script setup lang="ts">
import { BaseButton, BaseIcon, StatusCard } from '@curlytail/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="The steps on the way">
      <div class="status-card-demo-steps">
        <StatusCard name="Drafts" title="Ready to publish" detail="Article card, Pull quote and Briefing" color="warning">
          <template #actions>
            <BaseButton label="Open" size="sm" color="neutral" variant="soft" />
            <BaseButton label="Publish" size="sm" color="neutral" />
          </template>
        </StatusCard>
        <BaseIcon name="i-lucide-chevron-right" class="status-card-demo-arrow" />
        <StatusCard name="Preview" title="Nothing to try" detail="Publish, and the release is here to try before it’s live.">
          <template #actions><BaseButton label="Releases" size="sm" color="neutral" variant="soft" /></template>
        </StatusCard>
        <BaseIcon name="i-lucide-chevron-right" class="status-card-demo-arrow" />
        <StatusCard name="Live" title="Readers see it" detail="Release 2, 24 Nov, 18:42" color="success" halo>
          <template #aside>
            <BaseButton icon="i-lucide-arrow-up-right" size="xs" color="neutral" variant="ghost" aria-label="See it" />
          </template>
          <template #actions><BaseButton label="Releases" size="sm" color="neutral" variant="soft" /></template>
        </StatusCard>
      </div>
    </SpecimenRow>
    <SpecimenRow label="Colours, and while it loads">
      <SpecimenItem label="Primary"><StatusCard name="Preview" title="Being tried" color="primary" class="status-card-demo" /></SpecimenItem>
      <SpecimenItem label="Error"
        ><StatusCard name="Build" title="Failed" detail="The kit has no Quote block." color="error" class="status-card-demo"
      /></SpecimenItem>
      <SpecimenItem label="Loading"><StatusCard loading class="status-card-demo" /></SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.status-card-demo-steps {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) auto minmax(0, 1fr);
  gap: 0.875rem;
  width: min(56rem, 100%);
}
.status-card-demo-arrow {
  align-self: center;
  width: 1rem;
  height: 1rem;
  color: var(--editor-text-dimmed);
}
.status-card-demo {
  width: 15rem;
}
</style>
