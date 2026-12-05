<script setup lang="ts">
import { BaseBadge, BaseButton, BaseVisuallyHidden, StatusDot } from '@curlytail/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="What a colour says">
      <SpecimenItem label="A dot and a word">
        <BaseBadge color="success" variant="soft">
          <StatusDot color="success" />
          Online
          <BaseVisuallyHidden>: the server and its storage answer.</BaseVisuallyHidden>
        </BaseBadge>
      </SpecimenItem>
      <SpecimenItem label="A dot alone">
        <p class="visually-hidden-demo-line">
          <StatusDot color="error" />
          <BaseVisuallyHidden>Error:</BaseVisuallyHidden>
          The title binds to nothing.
        </p>
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="What an icon says">
      <SpecimenItem label="A count">
        <BaseButton icon="i-lucide-inbox" color="neutral" variant="ghost"> 3<BaseVisuallyHidden> new messages</BaseVisuallyHidden> </BaseButton>
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.visually-hidden-demo-line {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
}
</style>
