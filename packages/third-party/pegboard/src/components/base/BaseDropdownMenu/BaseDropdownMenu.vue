<script setup lang="ts">
import { computed } from 'vue'
import { DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger } from 'reka-ui'
import BaseMenuContent from './BaseMenuContent.vue'
import BaseMenuSheet from './BaseMenuSheet.vue'
import { useNarrowScreen } from '../../../composables/useNarrowScreen'
import { usePortalTarget } from '../../../composables/usePortalTarget'
import type { BaseDropdownMenuProps } from './scripts/BaseDropdownMenu.types'

const props = withDefaults(defineProps<BaseDropdownMenuProps>(), { modal: true, portal: true, sheet: 'narrow' })
const open = defineModel<boolean>('open')
defineSlots<{ default?: (props: { open: boolean }) => unknown }>()

const portalTarget = usePortalTarget()
const narrow = useNarrowScreen()
const asSheet = computed(() => props.sheet === 'narrow' && narrow.value)
const content = computed(() => ({ side: 'bottom' as const, sideOffset: 8, collisionPadding: 8, ...props.content }))
</script>

<template>
  <BaseMenuSheet v-if="asSheet" v-slot="{ open: isOpen }" v-model:open="open" :items="items" :title="title" :disabled="disabled" :ui="ui">
    <slot :open="isOpen" />
  </BaseMenuSheet>
  <DropdownMenuRoot v-else v-slot="{ open: isOpen }" v-model:open="open" :modal="modal">
    <DropdownMenuTrigger as-child :disabled="disabled">
      <slot :open="isOpen" />
    </DropdownMenuTrigger>
    <DropdownMenuPortal :to="portalTarget" :disabled="!portal">
      <BaseMenuContent :items="items" :content="content" :ui="ui" />
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
