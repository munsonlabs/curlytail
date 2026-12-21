<script setup lang="ts">
import { computed, ref } from 'vue'
import { BaseButton, BaseDropdownMenu, ConfirmButton, useConfirmItem } from '@curlytail/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const said = ref('Nothing yet.')
const deleting = useConfirmItem(
  { label: 'Delete', question: 'Delete it?', icon: 'i-lucide-trash-2', color: 'error' },
  () => (said.value = 'Deleted.'),
)
const menu = computed(() => [[{ label: 'Duplicate', icon: 'i-lucide-copy', onSelect: () => (said.value = 'Duplicated.') }], [deleting.item.value]])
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
    <SpecimenRow label="Elsewhere">
      <SpecimenItem label="An icon alone, in a tooltip">
        <ConfirmButton
          label="Delete the draft"
          question="Delete the draft?"
          tooltip="Delete the draft: the published one stays"
          asking-tooltip="Click again to delete it"
          icon="i-lucide-trash-2"
          icon-only
          size="xs"
          @confirm="said = 'Deleted the draft.'"
        />
      </SpecimenItem>
      <SpecimenItem label="A menu item">
        <BaseDropdownMenu :items="menu" :content="{ align: 'end' }">
          <BaseButton icon="i-lucide-ellipsis" size="xs" color="neutral" variant="ghost" aria-label="More for the draft" />
        </BaseDropdownMenu>
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
  <p>{{ said }}</p>
</template>
