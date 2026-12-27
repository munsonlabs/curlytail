<script setup lang="ts">
import { computed, ref } from 'vue'
import { useEditor } from '@curlytail/editor'
import { BaseButton, BaseCaption, BaseInput } from '@curlytail/pegboard'
import AskThread from '../ask/AskThread.vue'
import { editorAsksOf } from '../prompt/editorAsks'

// Match a website, in the Theme tab, asked as everything in the editor is: its steps, Stop, then Keep or Discard. The
// prompt keeps it, so it's still there with the tab closed, and in the prompt's thread too.
const editor = useEditor()
const asks = editorAsksOf(editor)
const siteLook = computed(() => asks.value?.siteLook)
const waiting = computed(() => !!asks.value?.waiting.value)
const looks = computed(() => siteLook.value && { ...siteLook.value, history: siteLook.value.history.filter((entry) => entry.mode === 'look') })

const typed = ref('')
async function match() {
  const asked = typed.value
  if (!asked.trim() || !siteLook.value || waiting.value) return
  typed.value = ''
  if (!(await siteLook.value.run(asked)) && !typed.value) typed.value = asked
}
</script>

<template>
  <div class="match-site">
    <form class="match-site-row" @submit.prevent="match">
      <BaseInput
        v-model="typed"
        size="sm"
        class="match-site-input"
        placeholder="Match a website: example.com"
        aria-label="Website to match"
        :disabled="siteLook?.running"
      />
      <BaseButton v-if="siteLook?.running" label="Stop" icon="i-lucide-square" size="sm" color="neutral" variant="soft" @click="siteLook.stop" />
      <BaseButton v-else type="submit" label="Generate" size="sm" icon="i-lucide-globe" :disabled="!typed.trim() || !siteLook || waiting" />
    </form>
    <BaseCaption v-if="waiting && !looks?.history.length" text="Keep or discard what’s waiting in Ask AI to match a website." />
    <AskThread v-if="looks?.history.length" :generated="looks" class="match-site-thread" />
  </div>
</template>

<style scoped>
.match-site {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}
.match-site-row {
  display: flex;
  gap: 0.375rem;
}
.match-site-input {
  flex: 1;
}
.match-site-thread {
  max-height: 16rem;
  margin-top: 0.25rem;
}
</style>
