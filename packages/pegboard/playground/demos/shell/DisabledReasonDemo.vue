<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, BaseSwitch, DisabledReason } from '@curlytail/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const publisher = ref(false)
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Off, saying why">
      <SpecimenItem label="A publisher’s">
        <DisabledReason v-slot="{ off }" :reason="publisher ? undefined : 'Only a publisher can do this: you’re an editor.'">
          <BaseButton label="Publish" icon="i-lucide-upload" :disabled="off" />
        </DisabledReason>
      </SpecimenItem>
      <SpecimenItem label="Who you are">
        <BaseSwitch v-model="publisher" label="A publisher" />
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>
