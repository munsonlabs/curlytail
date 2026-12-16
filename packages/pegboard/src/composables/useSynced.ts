import { ref, watch, type Ref } from 'vue'
import { tryOnScopeDispose, useEventListener } from '@vueuse/core'
import { holdPage } from '../utils/pageHold'
import type { ScriptDocs } from '../types/docs'
import type { Problem, SyncedOptions } from '../types/feedback'

/**
 * A value from a server, saved a moment after each change: `load()` reads it, `save(value)` writes it. One the server
 * hasn't got yet (`fresh(loaded)`) starts from a copy of `seed`, saved at once. While a change isn't saved, the page is
 * held (`holdPage`): leaving would lose it. A save that fails is in `saveError`, and tried again at the next change;
 * one refused because someone else saved since (status 409) sets `conflict`, after which nothing more is saved. A
 * load that fails is in `error`, and `missing` when the server hasn't got it at all (404). `retry()` tries a failed save
 * again now, rather than at the next change. A change still waiting is saved at once when the page is hidden (closed,
 * or another tab's opened) or the part of it that made this goes, so the next page reads it saved. A change is a new
 * value given to `value`: one changed in place isn't seen.
 */
export function useSynced<Value>({ load, save: write, seed, fresh = () => false, delay = 400, empty = [] as Value }: SyncedOptions<Value>) {
  const value = ref(empty) as Ref<Value>
  const loaded = ref(false)
  const error = ref('')
  const missing = ref(false)
  const saveError = ref('')
  const conflict = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  let skip = false
  // What the last save wrote: a change saved straight away, before the watcher hears of it, isn't saved again.
  let sent: Value | undefined
  let letGo: (() => void) | undefined
  const markUnsaved = (now: boolean) => {
    if (now) letGo ??= holdPage()
    else {
      letGo?.()
      letGo = undefined
    }
  }

  const save = async () => {
    clearTimeout(timer)
    timer = undefined
    if (conflict.value) return
    sent = value.value
    await write(sent)
    saveError.value = ''
    // Saved, unless it changed again while saving: that change's save is still to come.
    if (timer === undefined) markUnsaved(false)
  }
  const failed = (problem: Problem) => {
    saveError.value = problem.message ?? ''
    if (problem.status === 409) conflict.value = true
  }
  watch(value, (now) => {
    if (!loaded.value || skip) return void (skip = false)
    if (now === sent) return
    clearTimeout(timer)
    markUnsaved(true)
    timer = setTimeout(() => void save().catch(failed), delay)
  })

  load()
    .then(async (got) => {
      skip = true
      const isFresh = fresh(got)
      value.value = isFresh ? copyOf(seed as Value) : got
      if (isFresh) await save()
      loaded.value = true
    })
    .catch((problem: Problem) => {
      error.value = problem.message ?? ''
      missing.value = problem.status === 404
    })

  const retry = () => save().catch(failed)
  const saveWaiting = () => timer !== undefined && void retry()
  useEventListener(globalThis.document, 'visibilitychange', () => document.visibilityState === 'hidden' && saveWaiting())
  tryOnScopeDispose(saveWaiting)

  return { value, loaded, error, missing, saveError, conflict, save, retry }
}

/** A copy of what's saved, as it's saved: JSON, so free of Vue's proxies, which `structuredClone` won't copy. */
const copyOf = <Value>(value: Value): Value => JSON.parse(JSON.stringify(value))

export const docs: ScriptDocs = {
  useSynced: {
    howItWorks: [
      '`useSynced` loads once, then watches the value. A change after it’s loaded starts a timer (`delay`, 400ms), restarted by each further change, so a burst of typing is one save.',
      'A change is a new value: give `value` a changed copy, never change the one it holds in place, which it doesn’t see. A change saved at once with `save()` isn’t saved again when the watcher hears of it.',
      'From the first unsaved change, it calls `holdPage()`, which counts the page as held (`pageHeld`). It lets go once a save lands with no newer change waiting.',
      'A change still waiting is saved at once when the page is hidden (closed, or another tab opened) or the scope that made it ends (the page left): the next page reads it saved, and a closed tab doesn’t lose it.',
      'A failed save sets `saveError`, and the next change tries again, or `retry()` (SaveProblem’s Try again) at once. A 409 (someone else saved since) sets `conflict`, and from then on it saves nothing: yours would overwrite theirs.',
      'If the server hasn’t got the value yet (`fresh`), it starts from a copy of `seed` (through JSON) and saves that at once.',
      '`SaveProblem` is only the banner: it shows the conflict with a Reload button, or the save error.',
    ],
    tryIt: 'Type in the field, and choose how the next save goes.',
    usage: `<script setup lang="ts">
import { BaseInput, SaveProblem, useSynced } from '@curlytail/pegboard'

const title = useSynced({
  load: async () => (await fetch('/api/title')).text(),
  save: async (value: string) => {
    await fetch('/api/title', { method: 'PUT', body: value })
  },
  empty: '',
})
</script>

<template>
  <BaseInput v-model="title.value.value" :disabled="!title.loaded.value" aria-label="Title" />
  <SaveProblem :conflict="title.conflict.value" :error="title.saveError.value" :retry="title.retry" what="the title" />
</template>`,
  },
}
