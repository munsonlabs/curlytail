import { ref, watch, type Ref } from 'vue'
import { tryOnScopeDispose, useEventListener } from '@vueuse/core'
import { holdPage } from '../utils/pageHold'
import type { ScriptDocs } from '../types/docs'
import type { Problem, SyncedOptions } from '../types/feedback'

/** A value from a server, saved a moment after each change: `load()` reads it, `save(value)` writes it. */
export function useSynced<Value>({ load, save: write, seed, fresh = () => false, delay = 400, empty = [] as Value }: SyncedOptions<Value>) {
  const value = ref(empty) as Ref<Value>
  const loaded = ref(false)
  const error = ref('')
  const missing = ref(false)
  const saveError = ref('')
  const conflict = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  // What was last loaded or saved: the watcher saves nothing for it, whether it hears of it or not.
  let sent: Value | undefined
  let letGo: (() => void) | undefined
  const markUnsaved = (now: boolean) => {
    if (now) letGo ??= holdPage()
    else {
      letGo?.()
      letGo = undefined
    }
  }

  // Saves go one at a time, each once the last has answered, so it carries the revision that one was given.
  let saving: Promise<unknown> = Promise.resolve()
  let waiting = 0
  const writeUnlessConflicted = async (next: Value) => {
    if (conflict.value) return false
    await write(next)
    return true
  }
  // With none out, it goes now rather than a tick later: a page being hidden may not wait.
  const writeInTurn = (next: Value) => {
    const started = waiting ? saving.then(() => writeUnlessConflicted(next)) : writeUnlessConflicted(next)
    waiting++
    const turn = started.finally(() => waiting--)
    saving = turn.catch(() => undefined)
    return turn
  }

  const save = async () => {
    clearTimeout(timer)
    timer = undefined
    sent = value.value
    if (!(await writeInTurn(sent))) return false
    saveError.value = ''
    // Saved, unless it changed again while saving or another save waits: that one is still to come.
    if (timer === undefined && !waiting) markUnsaved(false)
    return true
  }
  const failed = (problem: Problem) => {
    saveError.value = problem.message ?? ''
    if (problem.status === 409) conflict.value = true
    return false
  }
  const saveNow = () => save().catch(failed)
  watch(value, (now) => {
    if (!loaded.value || now === sent) return
    clearTimeout(timer)
    markUnsaved(true)
    timer = setTimeout(() => void saveNow(), delay)
  })

  load()
    .then(async (got) => {
      const isFresh = fresh(got)
      value.value = isFresh ? copyOf(seed as Value) : got
      sent = value.value
      if (isFresh) await save()
      loaded.value = true
    })
    .catch((problem: Problem) => {
      error.value = problem.message ?? ''
      missing.value = problem.status === 404
    })

  const saveWaiting = () => timer !== undefined && void saveNow()
  useEventListener(globalThis.document, 'visibilitychange', () => document.visibilityState === 'hidden' && saveWaiting())
  tryOnScopeDispose(saveWaiting)

  return { value, loaded, error, missing, saveError, conflict, save: saveNow, retry: saveNow }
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
      'Saves go one at a time: one asked for while another is out waits for its answer, so it carries the revision that one was given and the server never takes your own change for someone else’s.',
      'A failed save sets `saveError`, and the next change tries again, or `retry()` (SaveProblem’s Try again) at once. A 409 (someone else saved since) sets `conflict`, and from then on it saves nothing: yours would overwrite theirs.',
      '`save()` saves at once and answers whether it saved; a failure shows as a waiting change’s does, so a caller only decides whether to go on.',
      'If the server hasn’t got the value yet (`fresh`), it starts from a copy of `seed` (through JSON) and saves that at once.',
      'A load that fails sets `error`, and `missing` too when the server hasn’t got it at all (404).',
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
