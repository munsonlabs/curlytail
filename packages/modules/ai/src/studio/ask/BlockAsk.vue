<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Kit, TokenValues } from '@curlytail/core'
import { readLibraryLook } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import { BaseButton, BaseCaption, BaseInput, PromptStarters } from '@curlytail/pegboard'
import { blockRequest, checkBlock } from '../../requests/index'
import type { BlockAnswer, MadeBlock } from '../../types/index'
import { createRunLog } from '../prompt/runLog'
import { useGenerated } from '../prompt/useGenerated'
import { aiOf } from '../service'
import AskCard from './AskCard.vue'
import AskThread from './AskThread.vue'
import LeaveChoice from './LeaveChoice.vue'
import BlockTrialFrame from './BlockTrialFrame.vue'
import { type ListedExtension, keepAiBlock } from './aiBlocks'
import { tryBlock } from './blockTrial'
import { BLOCK_STARTERS, type Starter } from './starters'

const props = defineProps<{
  library: string
  cantChange?: string
  extensions: ListedExtension[]
  kit: Kit
  add: (sent: { name: string; zip: Uint8Array }) => Promise<unknown>
}>()
const host = useHost()
const ai = aiOf(host)

const text = ref('')
const change = ref('')
const log = createRunLog()
// A block is shown before it's kept: Keep adds it to the library's AI blocks, and Discard has nothing to put back.
const making = reactive(
  useGenerated<MadeBlock>({
    call: () => ai.call('generateBlock'),
    log,
    putBack: () => {},
    save: (made) => keepAiBlock({ extensions: props.extensions, add: props.add, made }),
  }),
)
const vars = ref<TokenValues>({})
void readLibraryLook(host.client, props.library).then((look) => (vars.value = look.vars))

function ask(prompt: string, block?: MadeBlock) {
  if (making.running) return false
  const logged = log.start({ mode: 'block', prompt, label: block ? 'Changing the block' : 'A new block' })
  const taken = Object.keys(props.kit.blocks)
  return making.ask<BlockAnswer, MadeBlock>(logged, {
    noAi: 'No AI is connected to ask for a block.',
    firstStep: block ? 'Changing the block' : 'Writing the block',
    request: (attempt) => blockRequest({ prompt, block, taken, attempt }),
    check: (answer) => checkBlock(answer, { tryIt: (code) => tryBlock(code, { vars: vars.value }), taken, onTrying: () => logged.step('Trying it') }),
    accept: (made) => {
      making.review = made
      return { waiting: true, note: made.note ?? 'It draws.' }
    },
  })
}

async function askAgain() {
  const how = change.value.trim()
  if (!how || !making.review) return
  change.value = ''
  if (!(await ask(how, making.review))) change.value = how
}

async function start(starter: Starter) {
  if (!(await ask(starter.prompt))) text.value = starter.prompt
}

// Sent here to build what new widgets couldn't draw (`?ask=`): asked at once, and the address forgets it.
const route = useRoute()
const router = useRouter()
onMounted(async () => {
  const sent = typeof route.query.ask === 'string' ? route.query.ask.trim() : ''
  if (!sent || props.cantChange) return
  void router.replace({ query: { ...route.query, ask: undefined } })
  await ai.checkOwn()
  if (!ai.call('generateBlock') || !(await ask(sent))) text.value = sent
})
</script>

<template>
  <div class="block-ask">
    <AskCard
      v-model:text="text"
      :placeholder="cantChange ?? `A block for ${host.libraryName(library)}’s widgets to draw: “A turnout gauge, a ring filling to the turnout”`"
      :disabled="making.keeping"
      :locked="!!cantChange"
      :running="making.running"
      :waiting="!!making.review"
      :send="ask"
      @stop="making.stop"
    >
      <template v-if="making.history.length" #answer>
        <AskThread :generated="making">
          <template #waiting>
            <section v-if="making.review" class="block-ask-made">
              <BlockTrialFrame :code="making.review.code" :vars="vars" />
              <BaseCaption :text="`${String(making.review.block.label ?? making.review.block.type)} · ${String(making.review.block.type)}`" />
              <form class="block-ask-again" @submit.prevent="askAgain">
                <BaseInput
                  v-model="change"
                  size="sm"
                  placeholder="What to change: a thicker ring, a label under it…"
                  aria-label="What to change"
                  class="block-ask-change"
                />
                <BaseButton type="submit" label="Ask again" size="sm" color="neutral" variant="soft" :disabled="!change.trim() || making.keeping" />
              </form>
            </section>
          </template>
        </AskThread>
      </template>
    </AskCard>
    <PromptStarters
      v-if="!cantChange && !making.history.length && ai.answering.value !== 'no'"
      :items="BLOCK_STARTERS"
      :columns="3"
      @pick="start($event as Starter)"
    />
    <LeaveChoice :asks="[making]" />
  </div>
</template>

<style scoped>
.block-ask {
  display: flex;
  width: 100%;
  max-width: 40rem;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
  margin-inline: auto;
}
.block-ask-made {
  display: grid;
  gap: 0.75rem;
}
.block-ask-again {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}
.block-ask-change {
  flex: 1;
  min-width: 12rem;
}
</style>
