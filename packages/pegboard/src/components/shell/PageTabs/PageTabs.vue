<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseDropdownMenu from '../../base/BaseDropdownMenu/BaseDropdownMenu.vue'
import BaseTooltip from '../../base/BaseTooltip/BaseTooltip.vue'
import { useIsCurrentRoute } from '../../../composables/useRouteLink'
import { glideName } from '../../../utils/pageTransitions'
import type { BaseMenuItem } from '../../../types/base'
import type { PageTab, PageTabsProps } from './scripts/PageTabs.types'

const props = withDefaults(defineProps<PageTabsProps>(), { label: undefined, folded: 0, glide: undefined })

const isCurrentRoute = useIsCurrentRoute()
const isCurrent = (tab: PageTab) => tab.current ?? isCurrentRoute(tab.to)
const current = computed(() => props.items.find(isCurrent))
const named = (tab: PageTab) => (tab.count ? `${tab.label} · ${tab.count}` : tab.label)
const menuItems = computed<BaseMenuItem[]>(() =>
  props.items.map((tab) => ({ label: named(tab), icon: tab.icon, to: tab.to, type: 'checkbox', checked: isCurrent(tab) })),
)

const list = useTemplateRef<HTMLElement>('list')
const highlight = ref<{ left: string; width: string } | undefined>()
// Measured, not laid out: it slides from the tab it was on to the one it's on now.
async function place() {
  await nextTick()
  const on = list.value?.querySelector<HTMLElement>('[aria-current="page"]')
  if (!on || !list.value) return (highlight.value = undefined)
  // To the fraction of a pixel a tab's text is wide, which offsetLeft and offsetWidth round.
  const box = on.getBoundingClientRect()
  highlight.value = { left: `${box.left - list.value.getBoundingClientRect().left}px`, width: `${box.width}px` }
}
watch(() => [current.value, props.folded, props.items.length], place, { immediate: true, flush: 'post' })
const glidesAs = (part: string) => (props.glide ? glideName(`${props.glide}${part}`) : undefined)
</script>

<template>
  <nav data-slot="root" :class="['editor-bar', 'editor-pill', 'page-tabs', ui?.root]" :style="glidesAs('')" :aria-label="label" :data-folded="folded">
    <BaseDropdownMenu v-if="folded >= 2" :items="menuItems" :content="{ align: 'center' }" :ui="{ content: ui?.menu }">
      <BaseButton
        :icon="current?.icon"
        :label="current ? named(current) : label"
        trailing-icon="i-lucide-chevron-down"
        size="sm"
        color="neutral"
        variant="ghost"
      />
    </BaseDropdownMenu>
    <div v-else ref="list" class="page-tabs-list">
      <span class="page-tabs-track" aria-hidden="true">
        <span v-if="highlight" data-slot="highlight" :class="['page-tabs-highlight', ui?.highlight]" :style="[highlight, glidesAs('-highlight')]" />
      </span>
      <BaseTooltip v-for="(tab, at) in items" :key="tab.id ?? at" :text="named(tab)" :disabled="folded < 1">
        <BaseButton
          :to="tab.to"
          :icon="tab.icon"
          size="sm"
          color="neutral"
          variant="ghost"
          data-slot="tab"
          :class="['page-tabs-tab', ui?.tab]"
          :ui="{ leadingIcon: 'page-tabs-tab-icon' }"
          :style="glidesAs(`-tab-${tab.id ?? at}`)"
          :aria-current="isCurrent(tab) ? 'page' : undefined"
          :aria-label="folded >= 1 ? named(tab) : undefined"
        >
          <template v-if="folded < 1">
            {{ tab.label }}
            <span v-if="tab.count" data-slot="count" :class="['page-tabs-count', ui?.count]">{{ tab.count }}</span>
          </template>
        </BaseButton>
      </BaseTooltip>
    </div>
  </nav>
</template>

<style scoped src="./styles/PageTabs.css"></style>
<style src="./styles/PageTabs.tab.css"></style>
