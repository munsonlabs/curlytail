<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import { BaseApp, BaseEmpty } from '@curlytail/pegboard'
import { AppPage, ModuleParts, StudioSkeleton, providePageActions } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import { ownerOf } from '@curlytail/sdk/api'
import OverviewSkeleton from '../components/OverviewSkeleton.vue'
import { pageKey } from '../router/pageKey'
import AppHeader from './AppHeader.vue'
import AppLoader from './AppLoader.vue'
import { useEmbedding } from './embedding'
import './studioIcons'
import { useLibraryReady } from './useLibraryReady'
import { useStylesheets } from './useStylesheets'

const host = useHost()
const route = useRoute()
const { embedded, scroller, scheme } = useEmbedding()
// Come to from another of the studio's pages, the editor's shape is drawn at once: there's been a page already.
const cameFromPage = ref(false)
onBeforeUnmount(useRouter().afterEach((to, from) => (cameFromPage.value = from.matched.length > 0)))
const library = computed(() => (typeof route.params.library === 'string' ? route.params.library : undefined))
const fills = computed(() => route.meta.fills as 'widget' | 'layout' | undefined)
const { ready, appMissing } = useLibraryReady(host, library)
// The first page's code is in: the header's drawn with it, never a moment before its actions are.
const routed = computed(() => route.matched.length > 0)
// The overview waits in its own shape, under the header; any other page behind the loader.
const overviewWaiting = computed(() => !ready.value && route.name === 'dashboard')
const problem = computed(() => host.appProblemOf(library.value))
const hasMissingParts = computed(() => host.partsAt('app-missing').length > 0)
const pageActions = ref<HTMLElement | null>(null)
providePageActions(pageActions)
const setActions = (element: HTMLElement | null) => (pageActions.value = element)

// The open library's fonts, so its widgets draw with them and not whatever this computer has.
const fontsOf = computed(() => (library.value ? ownerOf(library.value) : undefined))
watch(fontsOf, (owner) => owner && void host.fonts.readFonts(owner), { immediate: true })
useStylesheets(() => (fontsOf.value ? host.fonts.stylesheetsOf(fontsOf.value) : []))

const accent = host.branding.accent
// The page's title is the app's it's mounted in.
if (!embedded) watch(host.branding.name, (name) => (document.title = name), { immediate: true })
</script>

<template>
  <BaseApp
    :accent="accent"
    :contained="embedded"
    :scheme="scheme()"
    :ui="{ root: embedded ? 'studio-frame studio-frame--embedded' : 'studio-frame' }"
  >
    <div ref="scroller" class="studio-view">
      <StudioSkeleton v-if="!ready && fills" :kind="fills" :name="library" :following="cameFromPage" />
      <AppLoader v-else-if="!routed || (!ready && !overviewWaiting)" />
      <div v-else-if="appMissing" class="studio-page editor-page studio-app-missing">
        <ModuleParts place="app-missing" :library="library" :problem="problem" />
        <BaseEmpty
          v-if="!hasMissingParts"
          variant="none"
          icon="i-lucide-package-x"
          title="No app to edit with"
          :description="problem || 'This library has no app of its own, and none is built into the studio.'"
        />
      </div>
      <RouterView v-else-if="fills" :key="pageKey(route)" />
      <div v-else class="studio-page editor-page">
        <AppHeader :library="library" :waiting="overviewWaiting" :set-actions="setActions" />
        <AppPage v-if="overviewWaiting"><OverviewSkeleton :name="library && host.libraryName(library)" /></AppPage>
        <RouterView v-else :key="pageKey(route)" />
      </div>
    </div>
  </BaseApp>
</template>

<style scoped>
.studio-page {
  min-height: var(--editor-app-height);
  overflow-x: clip;
  color: var(--editor-text);
}
/* The whole page's while it's the studio's, else only its own root's: nothing of the studio's reaches the page around it. */
:global(body:has(.studio-frame:not(.studio-frame--embedded))),
.studio-frame--embedded {
  margin: 0;
  background: var(--editor-page);
  color: var(--editor-text);
  font-family: var(--editor-font-sans);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
.studio-view {
  display: contents;
}
.studio-frame--embedded .studio-view {
  display: block;
  height: 100%;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.studio-app-missing {
  display: grid;
  place-items: center;
}
</style>
