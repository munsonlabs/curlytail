<script setup lang="ts">
import { computed, nextTick, shallowRef } from 'vue'
import { useEditor } from '@curlytail/editor'
import type { PageLook } from '@curlytail/editor/host'
import { pageDrafts } from './webviews'
import WebviewPreview, { type PageDrop } from './WebviewPreview.vue'

// The webview being edited, its whole page, on these drafts as they're edited: with the pointer on select, a click on
// it opens the widget it lands on. Where visual editing gives `blockDrop`, a block from Insert drops onto it, into the
// widget under the pointer, and a block on it dragged moves, into another part too.
const editor = useEditor()
const page = editor.service('webviewPage')!
const blockDrop = editor.service('blockDrop')
const drop: PageDrop | undefined = blockDrop && {
  positionAt: (widget, dragged, node, at) => blockDrop.positionAt(editor, widget, dragged, node, at),
  drop: (widget, dragged, node, position) => void blockDrop.drop(editor, widget, dragged, node, position),
}
const look = shallowRef<PageLook>()
void page.pageLook().then((read) => (look.value = read))
const drafts = computed(() => look.value && pageDrafts(page.library, editor.widgets, editor.vars, look.value))

async function open({ widget, node }: { widget: string; node: string }) {
  if (!editor.widgets.some((each) => each.id === widget)) return
  if (editor.selectedId !== widget) editor.select(widget)
  await nextTick()
  editor.node = node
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
      :pointer="editor.pointer"
      :drop="drop"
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
