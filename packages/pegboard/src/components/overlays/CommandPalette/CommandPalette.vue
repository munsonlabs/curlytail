<script setup lang="ts">
import { computed } from 'vue'
import { closeThenRun } from '../../../utils/closeThenRun'
import { useKeyBindings } from '../../../composables/useKeyBindings'
import { useLabels } from '../../../composables/useLabels'
import BaseCommandPalette from '../../base/BaseCommandPalette/BaseCommandPalette.vue'
import BaseModal from '../../base/BaseModal/BaseModal.vue'
import type { CommandPaletteProps, PaletteItem } from './scripts/CommandPalette.types'

const props = defineProps<CommandPaletteProps>()
const open = defineModel<boolean>('open', { default: false })
const labels = useLabels()
const pageBindings = useKeyBindings()
const bindings = computed(() => props.bindings ?? pageBindings)
const commands = closeThenRun(() => (open.value = false))
const withKeys = (item: PaletteItem): PaletteItem =>
  item.shortcut ? { ...item, kbds: bindings.value.keysOf({ id: item.shortcut, keys: item.kbds ?? [] }) } : item
const wrapped = computed(() => commands.wrap(props.groups.map((group) => ({ ...group, items: group.items.map(withKeys) }))))
</script>

<template>
  <BaseModal
    v-model:open="open"
    :ui="{ content: 'command-palette-content' }"
    :content="{ onCloseAutoFocus: commands.closed, 'aria-label': labels.palette }"
  >
    <template #content>
      <BaseCommandPalette :groups="wrapped" :placeholder="placeholder ?? labels.commandPalettePlaceholder" />
    </template>
  </BaseModal>
</template>

<style src="./styles/CommandPalette.content.css"></style>
