import { reactive } from 'vue'
import type { PromptThreadEntry, PromptThreadStep } from '@curlytail/pegboard'

// What the kit couldn't draw, said by new widgets: what it is, and a block that would, asked for in words.
export interface MissingBlock {
  what: string
  block: string
}

export interface RunEntry extends PromptThreadEntry {
  // What it asked for: a change to the open widget, new widgets, a new layout, a change to the open layout, a block, a
  // widget's sample, or a website's look.
  mode: 'change' | 'widgets' | 'layout' | 'layout-change' | 'block' | 'sample' | 'look'
  // What it was about: the widget's, the layout's or the website's name.
  about?: string
  // The widget a change was to, by id: the editor's thread is the open widget's.
  widget?: string
  steps: PromptThreadStep[]
  // What it made waits to be kept or discarded.
  waiting?: true
  missing?: MissingBlock[]
  // Kept, discarded, or replaced by an answer asked for on top of it before either.
  decision?: 'kept' | 'discarded' | 'replaced'
  // Said beside what's waiting when something was tried before it was kept or discarded.
  nudge?: string
}

// What a thread says a run was, unless the run says it itself.
export const runLabel = ({ mode, about, label }: RunEntry) =>
  label ??
  {
    change: `Changing ${about ?? 'this widget'}`,
    widgets: 'New widgets',
    layout: 'A layout',
    'layout-change': `Changing ${about ?? 'this layout'}`,
    block: 'A block',
    sample: `A sample for ${about ?? 'this widget'}`,
    look: `The look of ${about ?? 'a website'}`,
  }[mode]

// The latest change waiting for a decision, kept or discarded.
export const waitingRun = (entries: readonly RunEntry[]) => entries.findLast((entry) => entry.status === 'done' && entry.waiting && !entry.decision)

// What the editor's thread shows with a widget open: what was asked about it, and what wasn't about any one widget.
export const threadFor = (entries: readonly RunEntry[], widget: string | undefined) =>
  entries.filter((entry) => entry.widget === undefined || entry.widget === widget)

const ANOTHER_TAKE = '\n\n(Another take: different from the one just discarded.)'

// A run's prompt as its thread shows it, without the line asking for another take.
export const promptShown = (prompt: string) => prompt.replaceAll(ANOTHER_TAKE, '')

// A run's prompt asked again, to be different from the take just discarded: the line is said once, however often it's asked.
export const anotherTake = (prompt: string) => `${promptShown(prompt)}${ANOTHER_TAKE}`

export interface Run {
  entry: RunEntry
  step(label: string, detail?: string): void
  progress(live: string): void
  fail(detail?: string): void
  finish(status: Exclude<RunEntry['status'], 'running'>, fields?: Partial<RunEntry>): void
}

const LIMIT = 30

// What's been asked and how each went, step by step: a thread's entries, the latest 30.
export function createRunLog() {
  const entries = reactive<RunEntry[]>([])
  let count = 0

  // A new entry, running: `step` starts the next thing it does (the one before is done), `progress` says how that one's
  // getting on, `fail` marks it failed, `finish` ends the run.
  function start(fields: Pick<RunEntry, 'mode' | 'prompt'> & Partial<RunEntry>): Run {
    entries.push({ id: ++count, at: Date.now(), status: 'running', steps: [], ...fields })
    if (entries.length > LIMIT) entries.shift()
    const entry = entries.at(-1)!
    const settle = (state: PromptThreadStep['state']) => entry.steps.forEach((step) => step.state === 'active' && (step.state = state))
    return {
      entry,
      step(label, detail) {
        settle('done')
        entry.steps.push({ label, detail, state: 'active' })
      },
      progress(live) {
        const last = entry.steps.at(-1)
        if (last?.state === 'active') last.live = live
      },
      fail(detail) {
        const last = entry.steps.at(-1)
        if (!last) return
        last.state = 'failed'
        if (detail) last.detail = detail
      },
      finish(status, more = {}) {
        settle(status === 'done' ? 'done' : 'failed')
        Object.assign(entry, { status, endedAt: Date.now(), ...more })
      },
    }
  }

  function decide(decision: NonNullable<RunEntry['decision']>) {
    const waiting = waitingRun(entries)
    if (waiting) waiting.decision = decision
  }

  return { entries, start, decide }
}

export type RunLog = ReturnType<typeof createRunLog>
