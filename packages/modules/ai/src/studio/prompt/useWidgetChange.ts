import { type Ref, ref, watch } from 'vue'
import type { Definition, Kit } from '@curlytail/core'
import type { ApplyOptions } from '@curlytail/editor'
import { hasErrors, validateDefinition } from '@curlytail/core/editing'
import { formatProblem } from '@curlytail/sdk/checks'
import { type Edit, applyEdits, changeRequest } from '../../requests/index'
import { plural } from '../../requests/plural'
import type { AiCall, AiGuide, Picture, TurnBefore } from '../../types/index'
import { changesSaid, compareDefinitions } from './changes'
import { quickCommandFor } from './quickCommands'
import { type Run, type RunLog, promptShown } from './runLog'
import { useGenerated } from './useGenerated'

export interface WidgetChangeOptions {
  kit: () => Kit
  definition: Ref<Definition | undefined>
  variant: Ref<string>
  // The editor's own, so an answer is one step to undo, as a person's edit is.
  apply: (next: Definition, options?: ApplyOptions) => void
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
// after in the meantime (`showing`, `flip`), only drawn: no step to undo, and nothing saved.
export function useWidgetChange({ kit, definition, variant, apply, call, log, guide }: WidgetChangeOptions) {
  const showing = ref<'before' | 'after'>('after')
  // The app holds the change whichever it shows, so it's told the widget before it; drawn already, it's no step to undo.
  function putBack({ before }: Waiting) {
    apply(before, { record: showing.value === 'after' })
    showing.value = 'after'
  }
  const generated = useGenerated<Waiting>({ call, log, putBack, rerun: (prompt) => run(prompt) })
  const { result, review } = generated

  function flip() {
    if (!review.value) return
    showing.value = showing.value === 'after' ? 'before' : 'after'
    apply(review.value[showing.value], { record: false, tell: false })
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
    const before = definition.value!
    const checked = check(edits)
    if ('passed' in checked) apply(checked.passed)
    result.value = 'passed' in checked ? { ok: true, note: 'Done, without asking the AI.' } : { ok: false, note: checked.problems.join('\n') }
    if (!result.value.ok) run.fail(result.value.note)
    const summary = 'passed' in checked ? changesSaid(compareDefinitions(before, checked.passed)) : undefined
    run.finish(result.value.ok ? 'done' : 'failed', { note: result.value.note, summary })
    return result.value.ok
  }

  // The last change to this widget that's still on it, for a follow-up to build on: "make it bigger" means what it made.
  function turnBefore(widget: string): TurnBefore | undefined {
    const last = log.entries.findLast((entry) => entry.widget === widget && entry.status === 'done' && (!entry.decision || entry.decision === 'kept'))
    return last && { prompt: promptShown(last.prompt), answer: [last.note, last.summary].filter(Boolean).join(' ') }
  }

  async function run(prompt: string, { image }: { image?: Picture } = {}): Promise<boolean> {
    const widget = definition.value
    if (!prompt.trim() || generated.running.value || !widget) return false
    const on = variant.value
    const followsOn = turnBefore(widget.id)
    // Asked on top of a change still waiting, it builds on what that made, not on the widget before it.
    if (showing.value === 'before') flip()
    const logged = log.start({ mode: 'change', prompt, about: widget.name ?? widget.id, widget: widget.id, image: !!image })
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
      request: (attempt) =>
        changeRequest({
          prompt,
          kind,
          kit: kit(),
          definition: definition.value!,
          variant: on,
          image,
          turnBefore: followsOn,
          guide: guide?.(),
          attempt,
        }),
      check: ({ edits }) => {
        const count = Array.isArray(edits) ? edits.length : 0
        logged.step('Checking the edits against the kit', plural(count, 'edit'))
        return check(edits)
      },
      accept: (next) => {
        const current = definition.value!
        const summary = changesSaid(compareDefinitions(current, next))
        // An answer that changes nothing has nothing to keep or discard.
        if (JSON.stringify(current) === JSON.stringify(next)) return { summary }
        apply(next)
        // On top of a change waiting, Discard puts back what was there before both, and both are marked.
        const before = review.value?.before ?? current
        const changes = compareDefinitions(before, next)
        review.value = { before, after: next, marked: [...changes.added, ...changes.changed] }
        return { waiting: true, summary }
      },
    })
    stopOnAnother()
    return went
  }

  return { ...generated, keep, showing, flip, run }
}

export type WidgetChange = ReturnType<typeof useWidgetChange>
