<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseKbd from '../../base/BaseKbd/BaseKbd.vue'
import CommandPalette from '../../overlays/CommandPalette/CommandPalette.vue'
import { useLabels } from '../../../composables/useLabels'
import { useShortcuts } from '../../../composables/useShortcuts'
import { useGoTo } from '../../../composables/useGoTo'
import { searchGroups } from './scripts/searchGroups'
import { addDocsIcons } from '../../../utils/addDocsIcons'
import type { DocsSearchProps } from './scripts/DocsSearch.types'

addDocsIcons()

defineOptions({ inheritAttrs: false })
const props = defineProps<DocsSearchProps>()
const open = defineModel<boolean>('open', { default: false })
const labels = useLabels()
const { goTo } = useGoTo()
const groups = computed(() => searchGroups(props.items, goTo))

useShortcuts([{ keys: ['meta', 'k'], run: () => (open.value = !open.value), whileTyping: true }])
// Its keys are shown once its script runs, which they need, and which knows the reader's keyboard (⌘ or Ctrl).
const listening = ref(false)
onMounted(() => (listening.value = true))
</script>

<template>
  <BaseButton
    v-bind="$attrs"
    icon="i-lucide-search"
    :label="compact ? undefined : labels.docsSearch"
    :aria-label="compact ? labels.docsSearch : undefined"
    color="neutral"
    :variant="compact ? 'ghost' : 'soft'"
    data-slot="root"
    :class="['docs-search', ui?.root]"
    :data-compact="compact || undefined"
    @click="open = true"
  >
    <template v-if="!compact && listening" #trailing>
      <span data-slot="kbd" :class="['docs-search-kbds', ui?.kbd]" aria-hidden="true">
        <BaseKbd value="meta" size="sm" />
        <BaseKbd value="k" size="sm" />
      </span>
    </template>
  </BaseButton>
  <CommandPalette v-model:open="open" :groups="groups" :placeholder="labels.docsSearchPlaceholder" />
</template>

<style scoped src="./styles/DocsSearch.css"></style>
