<script setup lang="ts">
import { ref } from 'vue'
import { ConfirmButton } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const said = ref('Nothing yet.')
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Colours, as it asks">
      <SpecimenItem label="error">
        <ConfirmButton label="Delete" question="Delete it?" icon="i-lucide-trash-2" @confirm="said = 'Deleted.'" />
      </SpecimenItem>
      <SpecimenItem label="warning">
        <ConfirmButton label="Discard changes" color="warning" icon="i-lucide-undo-2" @confirm="said = 'Discarded.'" />
      </SpecimenItem>
      <SpecimenItem label="primary">
        <ConfirmButton label="Publish" question="Publish now?" color="primary" icon="i-lucide-upload" @confirm="said = 'Published.'" />
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
  <p>{{ said }}</p>
</template>
