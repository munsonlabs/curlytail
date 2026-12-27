import { type Ref, ref, watch } from 'vue'
import type { Definition, Kit } from '@curlytail/core'
import { hasErrors, validateDefinition } from '@curlytail/core/editing'
import { formatProblem } from '@curlytail/sdk/checks'
import { type Edit, applyEdits, changeRequest } from '../../requests/index'
import { plural } from '../../requests/plural'
import type { AiCall, AiGuide, Picture } from '../../types/index'
import { changesSaid, compareDefinitions } from './changes'
import { quickCommandFor } from './quickCommands'
import type { Run, RunLog } from './runLog'
import { useGenerated } from './useGenerated'

export interface WidgetChangeOptions {
  kit: () => Kit
  definition: Ref<Definition | undefined>
  variant: Ref<string>
  // The editor's own, so an answer is one step to undo, as a person's edit is.
  apply: (next: Definition, options?: { record?: boolean }) => void
  call: () => AiCall | undefined
  log: RunLog
  guide?: () => AiGuide | undefined
}

// An empty widget, or near enough: making it is a build, not a tweak.
const isEmpty = (definition: Definition) => !definition.root.children?.length

// What's waiting: the widget before and after, and the nodes the change added or changed, to mark on the canvas.
interface Waiting {
  before: Definition
  after: Definition
  marked: string[]
}

// Changing the open widget: a quick command when the prompt is one, else the AI, each answer held to the kit and asked
// again until it fits. What it changed is applied at once and waits to be kept or discarded, flipped to before and
// after in the meantime (`showing`, `flip`), drawn without being a step to undo.
export function useWidgetChange({ kit, definition, variant, apply, call, log, guide }: WidgetChangeOptions) {
  const showing = ref<'before' | 'after'>('after')
  function putBack({ before }: Waiting) {
    if (showing.value === 'after') apply(before)
    showing.value = 'after'
  }
  const generated = useGenerated<Waiting>({ call, log, putBack, rerun: (prompt) => run(prompt) })
  const { result, review } = generated

  function flip() {
    if (!review.value) return
    showing.value = showing.value === 'after' ? 'before' : 'after'
    apply(review.value[showing.value], { record: false })
  }
  // Kept as it was answered, whichever it showed.
  async function keep() {
    if (showing.value === 'before') flip()
    await generated.keep()
  }

  function check(edits: unknown): { passed: Definition } | { problems: string[] } {
    const widget = definition.value!
    const { definition: edited, problems: editProblems } = applyEdits(widget, edits)
    if (editProblems.length) return { problems: editProblems.map(({ message }) => message) }
    // A library keeps its widgets by id, so one renamed would land nowhere.
    const next = { ...edited, id: widget.id }
    const problems = validateDefinition(kit(), next)
    if (hasErrors(problems))
      return { problems: problems.filter((problem) => problem.severity !== 'warning').map((problem) => formatProblem(problem)) }
    return { passed: next }
  }

  function quickly(run: Run, edits: Edit[]) {
    run.step('A quick command', 'no model needed')
    const checked = check(edits)
    if ('passed' in checked) apply(checked.passed)
    result.value = 'passed' in checked ? { ok: true, note: 'Done, without asking the AI.' } : { ok: false, note: checked.problems.join('\n') }
    if (!result.value.ok) run.fail(result.value.note)
    run.finish(result.value.ok ? 'done' : 'failed', { note: result.value.note })
    return result.value.ok
  }

  async function run(prompt: string, { image }: { image?: Picture } = {}): Promise<boolean> {
    const widget = definition.value
    if (!prompt.trim() || generated.running.value || !widget) return false
    const on = variant.value
    const logged = log.start({ mode: 'change', prompt, about: widget.name ?? widget.id, image: !!image })
    const command = image ? undefined : quickCommandFor(prompt, { definition: widget, kit: kit(), variant: on })
    if (command) return quickly(logged, command)
    const kind = image || isEmpty(widget) ? 'build' : 'tweak'
    // Its edits are for this widget: another opened while it asks stops it, before an answer could land on that one.
    const stopOnAnother = watch(
      () => definition.value?.id,
      (id) => id !== widget.id && generated.stop(),
      { flush: 'sync' },
    )
    const went = await generated.ask<{ edits?: unknown; note?: string }, Definition>(logged, {
      noAi: 'That isn’t a quick command, and no AI is connected to ask.',
      firstStep: 'Asking the AI',
      detail: () => (kind === 'build' ? 'a build: the larger model' : 'a tweak: the quick model'),
      request: (attempt) => changeRequest({ prompt, kind, kit: kit(), definition: definition.value!, variant: on, image, guide: guide?.(), attempt }),
      check: ({ edits }) => {
        const count = Array.isArray(edits) ? edits.length : 0
        logged.step('Checking the edits against the kit', plural(count, 'edit'))
        return check(edits)
      },
      accept: (next) => {
        const before = definition.value!
        const changes = compareDefinitions(before, next)
        // An answer that changes nothing has nothing to keep or discard.
        if (JSON.stringify(before) === JSON.stringify(next)) return { summary: changesSaid(changes) }
        apply(next)
        review.value = { before, after: next, marked: [...changes.added, ...changes.changed] }
        return { waiting: true, summary: changesSaid(changes) }
      },
    })
    stopOnAnother()
    return went
  }

  return { ...generated, keep, showing, flip, run }
}

export type WidgetChange = ReturnType<typeof useWidgetChange>
