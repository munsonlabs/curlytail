<script setup lang="ts">
import { BaseButton, StatusRow } from '@curlytail/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="A list of places something is">
      <ul class="status-row-demo-list">
        <StatusRow as="li" title="Production" badge="In use" detail="https://app.example.com/curlytail" note="News 5.20.0" color="success">
          <template #actions>
            <BaseButton label="Edit" size="sm" color="neutral" variant="outline" />
          </template>
        </StatusRow>
        <StatusRow
          as="li"
          title="Staging"
          detail="https://staging.example.com/curlytail"
          error="Staging's app, at https://staging.example.com/curlytail, couldn't be read: it answered 404."
          color="error"
        >
          <template #actions>
            <BaseButton label="Use this" size="sm" color="neutral" variant="ghost" />
            <BaseButton label="Edit" size="sm" color="neutral" variant="outline" />
            <BaseButton icon="i-lucide-trash-2" size="sm" color="neutral" variant="ghost" aria-label="Remove Staging" />
          </template>
        </StatusRow>
        <StatusRow as="li" title="Mine" detail="https://dev.example.com/curlytail" note="Not read yet" />
      </ul>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.status-row-demo-list {
  display: grid;
  gap: 1rem;
  max-width: 40rem;
}
</style>
