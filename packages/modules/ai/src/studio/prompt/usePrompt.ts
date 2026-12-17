import { type Ref, computed, toRaw, watch } from 'vue'
import type { Definition, Kit } from '@curlytail/core'
import { hasErrors, validateDefinition } from '@curlytail/core/editing'
import { describeKit, formatIssue } from '@curlytail/sdk/checks'
import { type Edit, applyEdits, createEditSchema } from '../../requests/index'
import { plural } from '../../requests/plural'
import type { AiCall, AiGuide } from '../../types/index'
import { changesSaid, compareDefinitions } from './changes'
import { quickCommandFor } from './quickCommands'
import type { Run, RunLog } from './runLog'
import { useGenerated } from './useGenerated'

export interface PromptOptions {
  kit: () => Kit
  definition: Ref<Definition | undefined>
  variant: Ref<string>
  // The editor's own, so an answer is one step to undo, as a person's edit is.
  apply: (next: Definition) => void
  call: () => AiCall | undefined
  log: RunLog
  guide?: () => AiGuide | undefined
}

// Picture to copy, as the prompt attaches it.
export interface Picture {
  mediaType: string
  data: string
}

// An empty widget, or near enough: making it is a build, not a tweak.
const isEmpty = (definition: Definition) => !definition.root.children?.length

// Changing the open widget: a quick command when the prompt is one, else the AI, each answer held to the kit and asked
// again until it fits. What it changed is applied at once and waits to be kept or discarded.
export function usePrompt({ kit, definition, variant, apply, call, log, guide }: PromptOptions) {
  const asking = useGenerated<{ before: Definition; after: Definition }>({ call, log })
  const { result, review, keep } = asking

  // Any other change (an edit, an undo) keeps the one being reviewed. Raw, as the editor hands back its own reactive copy.
  watch(definition, (value) => {
    if (review.value && toRaw(value) !== review.value.after) keep()
  })

  function discard() {
    if (!review.value) return
    const { before } = review.value
    review.value = undefined
    apply(before)
    log.decide('discarded')
    result.value = { ok: true, note: 'Discarded.' }
  }

  const description = computed(() => describeKit(kit()))
  const schema = computed(() => createEditSchema(kit()))

  function check(edits: unknown): { passed: Definition } | { issues: string[] } {
    const widget = definition.value!
    const { definition: edited, issues } = applyEdits(widget, edits)
    if (issues.length) return { issues: issues.map((issue) => issue.message) }
    // A library keeps its widgets by id, so one renamed would land nowhere.
    const next = { ...edited, id: widget.id }
    const problems = validateDefinition(kit(), next)
    if (hasErrors(problems)) return { issues: problems.filter((problem) => problem.severity !== 'warning').map((problem) => formatIssue(problem)) }
    return { passed: next }
  }

  function quickly(run: Run, edits: Edit[]) {
    run.step('A quick command', 'no model needed')
    const checked = check(edits)
    if ('passed' in checked) apply(checked.passed)
    result.value = 'passed' in checked ? { ok: true, note: 'Done, without asking the AI.' } : { ok: false, note: checked.issues.join('\n') }
    if (!result.value.ok) run.fail(result.value.note)
    run.finish(result.value.ok ? 'done' : 'failed', { note: result.value.note })
  }

  async function run(prompt: string, { image }: { image?: Picture } = {}) {
    const widget = definition.value
    if (!prompt.trim() || asking.running.value || !widget) return
    const on = variant.value
    const logged = log.start({ mode: 'change', prompt, about: widget.name ?? widget.id, image: !!image })
    const command = image ? undefined : quickCommandFor(prompt, { definition: widget, kit: kit(), variant: on })
    if (command) return quickly(logged, command)
    if (!call()) {
      result.value = { ok: false, note: 'That isn’t a quick command, and no AI is connected to ask.' }
      return logged.finish('failed', { note: result.value.note })
    }
    const kind = image || isEmpty(widget) ? 'build' : 'tweak'
    await asking.attempt<{ edits?: unknown; note?: string }, Definition>(logged, {
      asking: 'Asking the AI',
      detail: () => (kind === 'build' ? 'a build: the larger model' : 'a tweak: the quick model'),
      request: (attempt) => ({
        prompt,
        kind,
        kit: description.value,
        schema: schema.value,
        definition: definition.value,
        variant: on,
        ...(guide?.() && { guide: guide() }),
        ...(image && { image }),
        ...(attempt && { attempt }),
      }),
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
        return { changes, summary: changesSaid(changes) }
      },
    })
  }

  return { ...asking, discard, run }
}

export type Prompt = ReturnType<typeof usePrompt>
