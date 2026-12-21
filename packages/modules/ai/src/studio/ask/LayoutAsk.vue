<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { Definition, LayoutDefinition } from '@curlytail/core'
import { useHost } from '@curlytail/editor/host'
import { AiMark, BaseButton, BasePopover, BaseTooltip, EditorPill, useShortcuts } from '@curlytail/pegboard'
import { createRunLog } from '../prompt/runLog'
import { useLayoutAsk } from '../prompt/useLayoutAsk'
import type { AiService } from '../service'
import AskCard from './AskCard.vue'
import AskThread from './AskThread.vue'
import { libraryForAi } from './libraryForAi'

// Ask AI in the layout editor, as the widget editor has it: top centre, ⌘J opening what to change ("make the lead full
// width on phones"), the layout changed through the editor's own `apply`, so ⌘Z undoes it, kept or discarded.
const props = defineProps<{
  library: string
  layout: LayoutDefinition
  layouts: LayoutDefinition[]
  widgets: Definition[]
  apply: (next: LayoutDefinition) => void
  compact?: boolean
}>()
const host = useHost()
const ai = host.service<AiService>('ai')!

const changing = reactive(
  useLayoutAsk({
    ...libraryForAi(host.workspaceFor(props.library)!, () => props.widgets),
    layouts: () => props.layouts,
    layout: () => props.layout,
    apply: (next) => props.apply(next),
    call: () => ai.call('generateLayout'),
    log: createRunLog(),
  }),
)
// Only while an AI that makes layouts is connected (the studio's own asked, if nothing else answers): with none, there's
// nothing to ask. Asked before it's drawn, so the bar it's in is drawn as wide as it'll stay.
await ai.checkOwn()
const canMake = computed(() => !!ai.call('generateLayout'))
const open = ref(false)
const text = ref('')
useShortcuts([{ keys: ['meta', 'j'], run: () => (open.value = !open.value), whileTyping: true, when: () => canMake.value }])
function ask(typed: string) {
  text.value = ''
  void changing.run(typed)
}
</script>

<template>
  <BasePopover v-if="canMake" v-model:open="open" :content="{ align: 'center', sideOffset: 8 }">
    <EditorPill>
      <BaseTooltip text="Ask for a change to this layout" :kbds="['meta', 'j']">
        <BaseButton
          size="md"
          color="neutral"
          :variant="open ? 'soft' : 'ghost'"
          class="layout-ask-button"
          aria-label="Ask AI"
          :aria-expanded="open"
          :data-open="open || undefined"
        >
          <AiMark />
          <template v-if="!compact">Ask AI</template>
        </BaseButton>
      </BaseTooltip>
    </EditorPill>
    <template #content>
      <div class="layout-ask">
        <AskCard
          v-model:text="text"
          placeholder="Make the lead full width on phones, or fill the Tech section with tech stories"
          action="Change it"
          :trail="false"
          :running="changing.running"
          @ask="ask"
          @stop="changing.stop"
        >
          <template v-if="changing.history.length" #answer><AskThread :generated="changing" /></template>
        </AskCard>
      </div>
    </template>
  </BasePopover>
</template>

<style scoped>
.layout-ask-button {
  gap: 0.4375rem;
  padding-inline: 0.375rem 0.625rem;
}
.layout-ask {
  width: min(30rem, calc(100vw - 2rem));
}
</style>
