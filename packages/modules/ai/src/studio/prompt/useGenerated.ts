import { computed, onScopeDispose, ref, shallowRef, watch } from 'vue'
import { holdPage } from '@curlytail/pegboard'
import { type Attempt, MAX_ATTEMPTS, askUntilItFits } from '../../requests/index'
import type { AiCall, Checked } from '../../types/index'
import type { Run, RunEntry, RunLog } from './runLog'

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
  check: (answer: Answer, asked: { advise: boolean }) => Checked<Passed>
  // Lands what passed, and says what it did for the log.
  accept: (passed: Passed, answer: Answer) => Partial<RunEntry>
}

interface GeneratedOptions<Waiting> {
  call: () => AiCall | undefined
  log: RunLog
  // Undoes the change waiting, as `discard` does.
  putBack: (waiting: Waiting) => void
}

// What asking the AI and checking its answer share wherever it's asked: whether it's running, how the last went, the
// change waiting to be kept or discarded, and `ask`, which asks until an answer fits (`askUntilItFits`) and stops
// when it's stopped.
export function useGenerated<Waiting>({ call, log, putBack }: GeneratedOptions<Waiting>) {
  const running = ref(false)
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

  function keep() {
    if (review.value) log.decide('kept')
    review.value = undefined
  }

  function discard() {
    const waiting = review.value
    if (!waiting) return
    review.value = undefined
    putBack(waiting)
    log.decide('discarded')
    result.value = { ok: true, note: 'Discarded.' }
  }

  async function ask<Answer extends { note?: string }, Passed>(run: Run, options: AskOptions<Answer, Passed>) {
    const generate = call()
    if (!generate) {
      result.value = { ok: false, note: options.noAi }
      return run.finish('failed', { note: options.noAi })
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
        return run.finish('failed', { note: result.value.note })
      }
      // Stopped while the answer was checked: it isn't landed.
      signal.throwIfAborted()
      const fields = options.accept(asked.passed, asked.answer)
      result.value = { ok: true, note: asked.answer.note }
      run.finish('done', { note: asked.answer.note, ...fields })
    } catch (error) {
      result.value = { ok: false, note: signal.aborted ? 'Stopped.' : (error as Error).message }
      run.finish(signal.aborted ? 'stopped' : 'failed', { note: result.value.note })
    } finally {
      running.value = false
    }
  }

  return {
    running,
    result,
    review,
    keep,
    discard,
    ask,
    stop: () => controller?.abort(),
    canGenerate: computed(() => !!call()),
    history: log.entries,
  }
}
