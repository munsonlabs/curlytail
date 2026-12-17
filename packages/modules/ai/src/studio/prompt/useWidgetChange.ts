import { type Ref, toRaw, watch } from 'vue'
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
  apply: (next: Definition) => void
  call: () => AiCall | undefined
  log: RunLog
  guide?: () => AiGuide | undefined
}

// An empty widget, or near enough: making it is a build, not a tweak.
const isEmpty = (definition: Definition) => !definition.root.children?.length

// Changing the open widget: a quick command when the prompt is one, else the AI, each answer held to the kit and asked
// again until it fits. What it changed is applied at once and waits to be kept or discarded.
export function useWidgetChange({ kit, definition, variant, apply, call, log, guide }: WidgetChangeOptions) {
  const putBack = ({ before }: { before: Definition }) => apply(before)
  const generated = useGenerated<{ before: Definition; after: Definition }>({ call, log, putBack })
  const { result, review, keep } = generated

  // Any other change (an edit, an undo) keeps the one being reviewed. Raw, as the editor hands back its own reactive copy.
  watch(definition, (value) => {
    if (review.value && toRaw(value) !== review.value.after) keep()
  })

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
  }

  async function run(prompt: string, { image }: { image?: Picture } = {}) {
    const widget = definition.value
    if (!prompt.trim() || generated.running.value || !widget) return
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
    await generated.ask<{ edits?: unknown; note?: string }, Definition>(logged, {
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
        review.value = { before, after: next }
        return { waiting: true, summary: changesSaid(changes) }
      },
    })
    stopOnAnother()
  }

  return { ...generated, run }
}

export type WidgetChange = ReturnType<typeof useWidgetChange>
