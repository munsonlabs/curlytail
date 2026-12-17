<script setup lang="ts">
import { computed, nextTick, shallowRef } from 'vue'
import { useStudio } from '@curlytail/editor'
import type { WebviewPageService } from './webviewPage'
import { type PageLook, pageDrafts } from './webviews'
import WebviewPreview from './WebviewPreview.vue'

// The webview being edited, its whole page, on these drafts as they're edited: with the pointer on select, a click on
// it opens the widget it lands on.
const studio = useStudio()
const page = studio.service<WebviewPageService>('webviewPage')!
const look = shallowRef<PageLook>()
void page.pageLook().then((read) => (look.value = read))
const drafts = computed(() => look.value && pageDrafts(page.library, studio.widgets, studio.vars, look.value))

async function open({ widget, node }: { widget: string; node: string }) {
  if (!studio.widgets.some((each) => each.id === widget)) return
  if (studio.selectedId !== widget) studio.select(widget)
  await nextTick()
  studio.node = node
}
</script>

<template>
  <div class="page-panel">
    <WebviewPreview
      :at="page.at"
      :library="page.library"
      :channels="page.channels()"
      :drafts="drafts"
      :titled="false"
      :pointer="studio.pointer"
      @pick="open"
    />
  </div>
</template>

<style scoped>
.page-panel {
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  overflow-y: auto;
  padding: 0.75rem;
}
</style>
