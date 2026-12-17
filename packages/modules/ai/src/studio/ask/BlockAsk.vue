<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Kit, TokenValues } from '@curlytail/core'
import { readLibraryLook } from '@curlytail/editor'
import { useHost } from '@curlytail/editor/host'
import { BaseButton, BaseCaption, BaseInput, PromptStarters, PromptThread, type PromptThreadEntry, type PromptThreadStep } from '@curlytail/pegboard'
import { askForBlock } from '../../requests/index'
import type { BlockRequest, MadeBlock } from '../../types/index'
import type { AiService } from '../service'
import AskCard from './AskCard.vue'
import BlockTrialFrame from './BlockTrialFrame.vue'
import { type ListedExtension, keepAiBlock } from './aiBlocks'
import { tryBlock } from './blockTrial'
import { BLOCK_STARTERS, type Starter } from './starters'

// A new block, asked for in words on a library's Extensions page: written by the AI as a web component, held to the rules
// and tried in a sandboxed frame before it's shown, then drawn here in the library's look. Ask again to change it, Keep
// to add it to the library's AI blocks extension (nothing's kept till then), or Discard it.
const props = defineProps<{
  library: string
  extensions: ListedExtension[]
  kit: Kit
  add: (sent: { name: string; zip: Uint8Array }) => Promise<unknown>
}>()
const host = useHost()
const ai = host.service<AiService>('ai')!

const text = ref('')
const change = ref('')
const asked = ref(false)
const run = ref<PromptThreadEntry>()
const made = ref<MadeBlock>()
const keeping = ref(false)
let controller: AbortController | undefined
const vars = ref<TokenValues>({})
void readLibraryLook(host.client, props.library).then((look) => (vars.value = look.vars))
const running = computed(() => run.value?.status === 'running')

async function ask(prompt: string, previous?: MadeBlock) {
  const generate = ai.call('generateBlock')
  if (!generate || running.value) return
  asked.value = true
  made.value = undefined
  controller = new AbortController()
  run.value = { id: Date.now(), prompt, status: 'running', at: Date.now(), label: previous ? 'Changing the block' : 'A new block', steps: [] }
  const entry = run.value
  const steps = entry.steps as PromptThreadStep[]
  try {
    made.value = await askForBlock({
      generate: (request: BlockRequest, options) => generate(request, options),
      tryIt: (code) => tryBlock(code, { vars: vars.value }),
      prompt,
      previous,
      taken: Object.keys(props.kit.blocks),
      onStep: (step) => (steps.forEach((each) => each.state === 'active' && (each.state = 'done')), steps.push({ label: step, state: 'active' })),
      signal: controller.signal,
    })
    Object.assign(entry, { status: 'done', endedAt: Date.now(), note: made.value.note ?? 'It draws.' })
  } catch (error) {
    const stopped = controller.signal.aborted
    Object.assign(entry, { status: stopped ? 'stopped' : 'failed', endedAt: Date.now(), note: stopped ? 'Stopped.' : (error as Error).message })
  }
  steps.forEach((each) => each.state === 'active' && (each.state = entry.status === 'done' ? 'done' : 'failed'))
}

function askAgain() {
  const how = change.value.trim()
  if (!how || !made.value) return
  change.value = ''
  void ask(how, made.value)
}

async function keep() {
  if (!made.value) return
  keeping.value = true
  try {
    await keepAiBlock({ extensions: props.extensions, add: props.add, made: made.value })
    made.value = undefined
  } catch (error) {
    if (run.value) run.value.note = (error as Error).message
  } finally {
    keeping.value = false
  }
}

function start(starter: Starter) {
  text.value = ''
  void ask(starter.prompt)
}

// Sent here to build what new widgets couldn't draw (`?ask=`): asked at once, and the address forgets it.
const route = useRoute()
const router = useRouter()
onMounted(async () => {
  const sent = typeof route.query.ask === 'string' ? route.query.ask.trim() : ''
  if (!sent) return
  void router.replace({ query: { ...route.query, ask: undefined } })
  await ai.checkOwn()
  if (ai.call('generateBlock')) void ask(sent)
  else text.value = sent
})
</script>

<template>
  <div class="block-ask">
    <AskCard
      v-model:text="text"
      :placeholder="`A block for ${host.libraryName(library)}’s widgets to draw: “A turnout gauge, a ring filling to the turnout”`"
      :disabled="keeping"
      :running="running"
      @ask="(prompt) => (ask(prompt), (text = ''))"
      @stop="controller?.abort()"
    >
      <template v-if="run" #answer>
        <PromptThread :entries="[run]" class="block-ask-thread" />
        <section v-if="made && !running" class="block-ask-made">
          <BlockTrialFrame :code="made.code" :vars="vars" />
          <BaseCaption :text="`${String(made.block.label ?? made.block.type)} · ${String(made.block.type)}`" />
          <form class="block-ask-actions" @submit.prevent="askAgain">
            <BaseInput
              v-model="change"
              size="sm"
              placeholder="What to change: a thicker ring, a label under it…"
              aria-label="What to change"
              class="block-ask-change"
            />
            <BaseButton type="submit" label="Ask again" size="sm" color="neutral" variant="ghost" :disabled="!change.trim()" />
            <BaseButton label="Discard" size="sm" color="neutral" variant="ghost" @click="made = undefined" />
            <BaseButton label="Keep" icon="i-lucide-check" size="sm" color="neutral" :loading="keeping" @click="keep" />
          </form>
        </section>
      </template>
    </AskCard>
    <PromptStarters v-if="!asked && ai.answering.value !== 'no'" :items="BLOCK_STARTERS" :columns="3" @pick="start($event as Starter)" />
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
.block-ask-thread {
  margin-top: 0.75rem;
  padding-inline: 0;
}
.block-ask-made {
  display: grid;
  gap: 0.75rem;
}
.block-ask-actions {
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
