<script setup lang="ts">
import { computed } from 'vue'
import { useKeyBindings } from '../../../composables/useKeyBindings'
import { useLabels } from '../../../composables/useLabels'
import ShortcutsSheetRow from './ShortcutsSheetRow.vue'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseModal from '../../base/BaseModal/BaseModal.vue'
import type { ShortcutsSheetProps } from './scripts/ShortcutsSheet.types'

const props = defineProps<ShortcutsSheetProps>()
const open = defineModel<boolean>('open', { default: false })
const labels = useLabels()
const pageBindings = useKeyBindings()
const bindings = computed(() => props.bindings ?? pageBindings)
const contentClass = computed(() => ['shortcuts-sheet-content', props.ui?.content].filter(Boolean).join(' '))

const shown = computed(() => props.groups.filter((group) => group.items.length))
// Every shortcut with its keys as they are now, to find which already has the keys pressed.
const current = computed(() => shown.value.flatMap((group) => group.items.map((item) => ({ ...item, keys: bindings.value.keysOf(item) }))))
const anyRebound = computed(() => props.rebindable && current.value.some((item) => bindings.value.isRebound(item.id)))
</script>

<template>
  <BaseModal v-model:open="open" :title="title ?? labels.shortcutsSheet" :ui="{ content: contentClass }">
    <template #body>
      <div data-slot="body" :class="['shortcuts-sheet-body', ui?.body]">
        <section v-for="group in shown" :key="group.label" data-slot="group" :class="['shortcuts-sheet-group', ui?.group]">
          <h3 data-slot="groupLabel" :class="['shortcuts-sheet-group-label', 'editor-label', ui?.groupLabel]">{{ group.label }}</h3>
          <ShortcutsSheetRow
            v-for="item in group.items"
            :key="item.id ?? item.label"
            :item="item"
            :bindings="bindings"
            :rebindable="rebindable && Boolean(item.id)"
            :shortcuts="current"
            :ui="ui"
          />
        </section>
      </div>
    </template>
    <template v-if="anyRebound" #footer>
      <BaseButton color="neutral" variant="ghost" icon="i-lucide-rotate-ccw" :label="labels.shortcutsSheetResetAll" @click="bindings.resetAll()" />
    </template>
  </BaseModal>
</template>

<style scoped src="./styles/ShortcutsSheet.css"></style>
<style src="./styles/ShortcutsSheet.content.css"></style>
