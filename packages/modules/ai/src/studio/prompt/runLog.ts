import { reactive } from 'vue'
import type { PromptThreadEntry, PromptThreadStep } from '@curlytail/pegboard'

// What a run changed, for its thread to say: nodes by id, and whether the widget's own fields changed.
export interface WidgetChanges {
  added: string[]
  removed: string[]
  changed: string[]
  widget: boolean
}

// What the kit couldn't draw, said by new widgets: what it is, and a block that would, asked for in words.
export interface MissingBlock {
  what: string
  block: string
}

export interface RunEntry extends PromptThreadEntry {
  // What it asked for: a change to the open widget, new widgets, a new layout, or a change to the open layout.
  mode: 'change' | 'widgets' | 'layout' | 'layout-change'
  // What it was about: the widget's or the layout's name.
  about?: string
  steps: PromptThreadStep[]
  // What it changed, while it waits to be kept or discarded.
  changes?: unknown
  missing?: MissingBlock[]
  decision?: 'kept' | 'discarded'
}

// What a thread says a run was.
export const runLabel = ({ mode, about }: RunEntry) =>
  ({
    change: `Changing ${about ?? 'this widget'}`,
    widgets: 'New widgets',
    layout: 'A layout',
    'layout-change': `Changing ${about ?? 'this layout'}`,
  })[mode]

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

  // The latest change waiting for a decision, kept or discarded.
  function decide(decision: NonNullable<RunEntry['decision']>) {
    const waiting = entries.findLast((entry) => entry.status === 'done' && entry.changes && !entry.decision)
    if (waiting) waiting.decision = decision
  }

  return { entries, start, decide }
}

export type RunLog = ReturnType<typeof createRunLog>
