import { computed, getCurrentInstance, onScopeDispose, ref, shallowRef, watch } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { holdPage } from '@curlytail/pegboard'
import { type Attempt, MAX_ATTEMPTS, askUntilItFits } from '../../requests/index'
import type { AiCall, Checked } from '../../types/index'
import { type Run, type RunEntry, type RunLog, anotherTake, waitingRun } from './runLog'

export interface Result {
  ok: boolean
  note?: string
}

interface AskOptions<Answer, Passed> {
  // What's said when no AI is connected to ask.
  noAi: string
  // What the first try is said as, and what each try asks of: which model, say.
  firstStep: string
  detail?: () => string
  request: (attempt: Attempt<Answer> | undefined) => unknown
  check: (answer: Answer, asked: { advise: boolean }) => Checked<Passed> | Promise<Checked<Passed>>
  // Lands what passed, and says what it did for the log.
  accept: (passed: Passed, answer: Answer) => Partial<RunEntry> | Promise<Partial<RunEntry>>
}

interface GeneratedOptions<Waiting> {
  call: () => AiCall | undefined
  log: RunLog
  // Undoes the change waiting, as `discard` does.
  putBack: (waiting: Waiting) => void
  // Saves what's waiting, for an answer shown before it's kept (a block): Keep waits for it.
  save?: (waiting: Waiting) => Promise<unknown>
  // Asks again, for Try another: the asker's own `run`.
  rerun?: (prompt: string) => Promise<boolean>
}

// The one loop every place the AI is asked shares: whether it's running, how the last went, the answer waiting to be
// kept or discarded, and `ask`, which asks until an answer fits (`askUntilItFits`), stops when it's stopped, and says
// whether it went, so a prompt that didn't can be given back.
export function useGenerated<Waiting>({ call, log, putBack, save, rerun }: GeneratedOptions<Waiting>) {
  const running = ref(false)
  const keeping = ref(false)
  const result = shallowRef<Result>()
  // What's waiting to be kept or discarded, as the asker needs to put it back.
  const review = shallowRef<Waiting>()
  let controller: AbortController | undefined
  // While it asks, or an answer waits to be kept, the page is held: leaving would lose it.
  let letGo: (() => void) | undefined
  function release() {
    letGo?.()
    letGo = undefined
  }
  watch(
    () => running.value || !!review.value,
    (busy) => {
      if (busy) letGo ??= holdPage()
      else release()
    },
  )
  // A page that goes stops its ask, and lets go: nothing it would land is there to land on.
  onScopeDispose(() => {
    controller?.abort()
    release()
  })

  // Leaving the page with an answer waiting asks first (`leaving`, answered by `leave`); closing the tab, the browser does.
  const leaving = shallowRef<(go: boolean) => void>()
  if (getCurrentInstance()) onBeforeRouteLeave(() => !review.value || new Promise<boolean>((resolve) => (leaving.value = resolve)))
  const warnOnClose = (event: BeforeUnloadEvent) => review.value && event.preventDefault()
  window.addEventListener('beforeunload', warnOnClose)
  onScopeDispose(() => window.removeEventListener('beforeunload', warnOnClose))
  async function leave(choice: 'keep' | 'discard' | 'stay') {
    const go = leaving.value
    leaving.value = undefined
    if (choice === 'keep') await keep()
    if (choice === 'discard') discard()
    go?.(choice !== 'stay' && !review.value)
  }

  async function keep() {
    const waiting = review.value
    if (!waiting || keeping.value) return
    if (save) {
      keeping.value = true
      try {
        await save(waiting)
      } catch (error) {
        result.value = { ok: false, note: (error as Error).message }
        const entry = waitingRun(log.entries)
        if (entry) entry.note = result.value.note
        return
      } finally {
        keeping.value = false
      }
    }
    review.value = undefined
    log.decide('kept')
  }

  function discard() {
    const waiting = review.value
    if (!waiting) return
    review.value = undefined
    putBack(waiting)
    log.decide('discarded')
    result.value = { ok: true, note: 'Discarded.' }
  }

  // What's waiting discarded, and the same asked again, to be different from it.
  function tryAnother(entry: RunEntry) {
    discard()
    return rerun!(anotherTake(entry.prompt))
  }

  async function ask<Answer extends { note?: string }, Passed>(run: Run, options: AskOptions<Answer, Passed>): Promise<boolean> {
    const generate = call()
    if (!generate) {
      result.value = { ok: false, note: options.noAi }
      run.finish('failed', { note: options.noAi })
      return false
    }
    running.value = true
    result.value = undefined
    controller = new AbortController()
    const signal = controller.signal
    try {
      const asked = await askUntilItFits<Answer, Passed>({
        firstStep: options.firstStep,
        onStep: (step) => run.step(step, options.detail?.()),
        onRefused: (found) => run.fail(`Didn’t fit: ${found.join('; ')}`),
        ask: (last) => generate(options.request(last), { signal, onProgress: ({ step }) => step && run.progress(step) }),
        check: options.check,
      })
      if ('problems' in asked) {
        result.value = { ok: false, note: `Gave up after ${MAX_ATTEMPTS} tries:\n${asked.problems.join('\n')}` }
        run.finish('failed', { note: result.value.note })
        return false
      }
      // Stopped while the answer was checked: it isn't landed.
      signal.throwIfAborted()
      const before = waitingRun(log.entries)
      const fields = await options.accept(asked.passed, asked.answer)
      // A new answer waiting takes the place of the one before it, as a block asked again does.
      if (fields.waiting && before) {
        delete before.waiting
        before.decision = 'replaced'
      }
      result.value = { ok: true, note: asked.answer.note }
      run.finish('done', { note: asked.answer.note, ...fields })
      return true
    } catch (error) {
      result.value = { ok: false, note: signal.aborted ? 'Stopped.' : (error as Error).message }
      run.finish(signal.aborted ? 'stopped' : 'failed', { note: result.value.note })
      return false
    } finally {
      running.value = false
    }
  }

  return {
    running,
    keeping,
    result,
    review,
    keep,
    discard,
    leaving,
    leave,
    tryAnother: rerun ? tryAnother : undefined,
    ask,
    stop: () => controller?.abort(),
    canGenerate: computed(() => !!call()),
    history: log.entries,
  }
}
