<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseDropdownMenu from '../../base/BaseDropdownMenu/BaseDropdownMenu.vue'
import EditorSheet from '../../overlays/EditorSheet/EditorSheet.vue'
import EditorPill from '../../shell/EditorPill/EditorPill.vue'
import EditorSurface from '../../shell/EditorSurface/EditorSurface.vue'
import PageTabs from '../../shell/PageTabs/PageTabs.vue'
import ThemeButton from '../../shell/ThemeButton/ThemeButton.vue'
import DocsOnThisPage from '../DocsOnThisPage/DocsOnThisPage.vue'
import DocsSearch from '../DocsSearch/DocsSearch.vue'
import DocsTree from '../DocsTree/DocsTree.vue'
import { useFitLevel } from '../../../composables/useFitLevel'
import { useLabels } from '../../../composables/useLabels'
import { useThemeMenu } from '../../../composables/useThemeMenu'
import { addDocsIcons } from '../../../utils/addDocsIcons'
import type { BaseMenuItem } from '../../../types/base'
import type { DocsLayoutProps, DocsLayoutSlots } from './scripts/DocsLayout.types'

addDocsIcons()

const props = withDefaults(defineProps<DocsLayoutProps>(), {
  tabs: () => [],
  groups: () => [],
  headings: () => [],
  search: undefined,
  current: undefined,
  source: undefined,
})
const slots = defineSlots<DocsLayoutSlots>()
const labels = useLabels()
const menuOpen = ref(false)
watch(
  () => props.current,
  () => (menuOpen.value = false),
)

const head = useTemplateRef<HTMLElement>('head')
// Short of room, a step at a time, as the studio's header: 1 the tabs their icons, 2 the tabs one menu, 3 search its
// icon, 4 the theme and the source one menu.
const { level: folded } = useFitLevel({ levels: 4, root: () => head.value, selector: '[data-head-bar]' })
const tabsFolded = computed(() => (folded.value >= 2 ? 2 : folded.value >= 1 ? 1 : 0))

// Fitted between frames once its script runs: the header shows from then on (see its sheet), and the theme's menu,
// which needs the script, is drawn.
const fitted = ref(false)
onMounted(() => requestAnimationFrame(() => (fitted.value = true)))

const theme = useThemeMenu()
const moreItems = computed<BaseMenuItem[]>(() => [
  ...(theme.pickable ? [theme.item.value] : []),
  ...(props.source ? [{ label: labels.value.docsSource, icon: 'i-lucide-github', to: props.source, target: '_blank' }] : []),
])
</script>

<template>
  <div
    data-slot="root"
    :class="['docs-layout', ui?.root]"
    :data-tree="groups.length ? '' : undefined"
    :data-headings="headings.length ? '' : undefined"
  >
    <header ref="head" data-slot="header" :class="['docs-layout-header', ui?.header]" :data-folded="folded" :data-fitted="fitted || undefined">
      <EditorPill data-slot="logo" :class="['docs-layout-logo', ui?.logo]" data-head-bar>
        <BaseButton
          v-if="groups.length"
          icon="i-lucide-menu"
          color="neutral"
          variant="ghost"
          :aria-label="labels.docsMenu"
          class="docs-layout-menu"
          @click="menuOpen = true"
        />
        <slot name="logo" />
      </EditorPill>
      <PageTabs v-if="tabs.length" :items="tabs" :label="labels.docsTabs" :folded="tabsFolded" class="docs-layout-tabs" data-head-bar />
      <EditorPill data-slot="actions" :class="['docs-layout-actions', ui?.actions]" data-head-bar>
        <DocsSearch v-if="search" :items="search" :compact="folded >= 3" />
        <slot name="actions" />
        <template v-if="folded < 4">
          <ThemeButton v-if="fitted" />
          <span v-else class="docs-layout-theme-space" />
          <BaseButton
            v-if="source"
            :to="source"
            target="_blank"
            icon="i-lucide-github"
            color="neutral"
            variant="ghost"
            :aria-label="labels.docsSource"
          />
        </template>
        <BaseDropdownMenu v-else-if="moreItems.length" :items="moreItems" :content="{ align: 'end' }">
          <BaseButton icon="i-lucide-ellipsis" color="neutral" variant="ghost" :aria-label="labels.docsMore" />
        </BaseDropdownMenu>
      </EditorPill>
    </header>

    <div class="docs-layout-body">
      <EditorSurface v-if="groups.length" as="aside" data-slot="tree" :class="['docs-layout-tree', ui?.tree]">
        <DocsTree :groups="groups" :current="current" />
      </EditorSurface>
      <main data-slot="page" :class="['docs-layout-page', ui?.page]"><slot /></main>
      <EditorSurface v-if="headings.length" as="aside" data-slot="headings" :class="['docs-layout-headings', ui?.headings]">
        <DocsOnThisPage :headings="headings" />
      </EditorSurface>
    </div>

    <footer v-if="slots.footer" data-slot="footer" :class="['docs-layout-footer', ui?.footer]"><slot name="footer" /></footer>

    <EditorSheet v-if="groups.length" v-model:open="menuOpen" :title="labels.docsPages" expands :ui="{ content: 'docs-layout-sheet' }">
      <template #body>
        <DocsTree :groups="groups" :current="current" @select="menuOpen = false" />
      </template>
    </EditorSheet>
  </div>
</template>

<style scoped src="./styles/DocsLayout.css"></style>
<style src="./styles/DocsLayout.sheet.css"></style>
