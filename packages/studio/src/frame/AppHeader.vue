<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue'
import {
  BaseButton,
  BaseDropdownMenu,
  type BaseMenuItem,
  EditorPill,
  PageTabs,
  ThemeButton,
  glideName,
  useFitLevel,
  useThemeMenu,
} from '@curlytail/pegboard'
import { AppMark } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import FeedButton from '../feed/FeedButton.vue'
import { useSession } from '../signIn/session'
import { libraryMenu, libraryTabs, studioTabs } from '../router/libraryTabs'

// While the open library's app is read (`waiting`), only its name: its tabs, its phone and the page's actions come in
// with it, all at once, rather than widening their pills one after another.
const props = defineProps<{ library?: string; waiting?: boolean; setActions: (element: HTMLElement | null) => void }>()
const host = useHost()
const { branding, libraries, modules } = host

const tabs = computed(() => (props.library ? libraryTabs(modules, host, props.library) : studioTabs(libraries.value.length)))
const switcher = computed<BaseMenuItem[][]>(() => [
  ...(props.library ? [libraryMenu(modules, host, props.library)] : []),
  libraries.value.map((each) => ({
    label: each.name,
    icon: 'i-lucide-library',
    to: { name: 'overview', params: { library: each.id } },
    // One of them is open: a radio says so, where a checkbox would read as something to tick.
    type: 'radio' as const,
    checked: each.id === props.library,
  })),
  [{ label: 'All libraries', icon: 'i-lucide-layout-grid', to: { name: 'home' } }],
])

const phone = computed(() => host.phoneFor(props.library))
const feedOpen = ref(false)
const theme = useThemeMenu()
const moreItems = computed<BaseMenuItem[]>(() => [
  ...(phone.value ? [{ label: `${phone.value.label}, on a phone`, icon: phone.value.icon, onSelect: () => (feedOpen.value = true) }] : []),
  theme.item.value,
])

const session = useSession()
const accountItems = computed<BaseMenuItem[][]>(() =>
  session
    ? [
        [{ label: session.person() || 'Signed in', type: 'label' as const }],
        [{ label: 'Sign out', icon: 'i-lucide-log-out', onSelect: () => void session.signOut() }],
      ]
    : [],
)

const head = useTemplateRef<HTMLElement>('head')
// Short of room, a step at a time: 1 the tabs their icons, 2 the tabs one menu, 3 the page's actions their icons, 4
// the library's name shorter, 5 the phone and light or dark one menu.
const { level: folded, fit } = useFitLevel({ levels: 5, root: () => head.value, selector: '[data-head-bar]' })
// The pills that come in with the library folded to fit before they're painted, not a frame after.
watch(
  () => props.waiting,
  () => void fit(),
  { flush: 'post' },
)
</script>

<template>
  <header ref="head" class="app-head" :data-folded="folded">
    <EditorPill class="app-head-place" :style="glideName('app-place')" data-head-bar>
      <BaseButton :to="{ name: 'home' }" color="neutral" variant="solid" size="sm" square aria-label="Every library">
        <AppMark class="app-head-mark" />
      </BaseButton>
      <span v-if="!library" class="app-head-name">{{ branding.name.value }}</span>
      <span v-else class="app-head-slash" aria-hidden="true">/</span>
      <BaseDropdownMenu v-if="library" :items="switcher" :content="{ align: 'start' }">
        <BaseButton
          :label="host.libraryName(library)"
          trailing-icon="i-lucide-chevrons-up-down"
          size="sm"
          color="neutral"
          variant="ghost"
          :class="{ 'app-head-library--short': folded >= 4 }"
        />
      </BaseDropdownMenu>
    </EditorPill>
    <PageTabs
      v-if="tabs.length && !waiting"
      :items="tabs"
      :label="library ? host.libraryName(library) : branding.name.value"
      :folded="folded >= 2 ? 2 : folded >= 1 ? 1 : 0"
      glide="app-nav"
      data-head-bar
    />
    <EditorPill v-if="!waiting" class="app-head-actions" :style="glideName('app-actions')" data-head-bar>
      <FeedButton v-if="phone" v-model:open="feedOpen" :phone="phone" :folded="folded >= 5" />
      <ThemeButton v-if="folded < 5" />
      <BaseDropdownMenu v-else :items="moreItems" :content="{ align: 'end' }">
        <BaseButton icon="i-lucide-ellipsis" size="sm" color="neutral" variant="ghost" aria-label="More" />
      </BaseDropdownMenu>
      <BaseDropdownMenu v-if="session" :items="accountItems" :content="{ align: 'end' }">
        <BaseButton icon="i-lucide-circle-user" size="sm" color="neutral" variant="ghost" aria-label="Signed in" />
      </BaseDropdownMenu>
      <div
        :ref="(element) => setActions(element as HTMLElement | null)"
        class="app-head-page-actions"
        :class="{ 'app-head-page-actions--icons': folded >= 3 }"
      />
    </EditorPill>
  </header>
</template>

<style scoped>
.app-head {
  position: fixed;
  z-index: 20;
  inset: 0 0 auto;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: start;
  gap: 0.75rem;
  padding: 0.75rem;
  pointer-events: none;
}
.app-head > * {
  pointer-events: auto;
}
.app-head-place {
  justify-self: start;
}
.app-head-actions {
  grid-column: 3;
  justify-self: end;
}
.app-head-mark {
  width: 1rem;
  height: 1rem;
}
.app-head-name {
  padding-inline: 0.25rem 0.375rem;
  font-size: 0.78125rem;
  font-weight: 600;
}
.app-head-slash {
  margin-inline: 0.125rem;
  color: var(--editor-text-dimmed);
  font-size: 0.78125rem;
}
.app-head-library--short {
  max-width: 7rem;
}
.app-head-page-actions {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}
.app-head-page-actions:empty {
  display: none;
}
/* Each label still there for a screen reader. */
.app-head-page-actions--icons :deep([data-slot='label']) {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
</style>
