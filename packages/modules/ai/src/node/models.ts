import type { AskOptions } from '../own-login/types'

// Which AI answers, which model each job is asked of and how hard it thinks: one table, a line a job, with no Node.

export type Ask = (options: AskOptions, signal?: AbortSignal) => Promise<unknown>

export const AIS = {
  claude: { id: 'claude', name: 'Claude' },
  codex: { id: 'codex', name: 'Codex' },
} as const

export type AiId = keyof typeof AIS

export const MODELS = {
  // A small edit to a widget, from the prompt bar.
  tweak: { claude: { model: 'claude-haiku-5-5', effort: 'low' }, codex: { effort: 'low' } },
  // A larger change to a widget.
  build: { claude: { model: 'claude-opus-5-5', effort: 'high' }, codex: { effort: 'high' } },
  // New widgets, or a whole library from a website.
  widgets: { claude: { model: 'claude-opus-5-5', effort: 'high' }, codex: { effort: 'high' } },
  // A sample to draw a widget with.
  sample: { claude: { model: 'claude-sonnet-5-5', effort: 'low' }, codex: { effort: 'low' } },
  // A page's layout for a library's widgets.
  layout: { claude: { model: 'claude-opus-5-5', effort: 'medium' }, codex: { effort: 'medium' } },
  // A new block, written as a web component.
  blocks: { claude: { model: 'claude-opus-5-5', effort: 'high' }, codex: { effort: 'high' } },
  // A website's look, as the kit's tokens.
  theme: { claude: { model: 'claude-haiku-5-5', effort: 'low' }, codex: { effort: 'low' } },
} satisfies Record<string, Record<AiId, { model?: string; effort: string }>>

export type Job = keyof typeof MODELS

let chosen: { ai?: string; model?: string } = {}

// A Worker has no `process`: there, nothing is set.
const setting = (name: string): string | undefined => (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env[name]

// What a command tells it to ask, over `CURLYTAIL_AI` and `CURLYTAIL_AI_MODEL`: the AI, and one model for every job.
export function chooseAi(choice: { ai?: string; model?: string }) {
  chosen = choice
}

// The AI answering: the one chosen, else `CURLYTAIL_AI`'s, Claude when it names none; one it doesn't know is said, as
// the answer to what asked.
export function currentAi() {
  const id = chosen.ai || setting('CURLYTAIL_AI') || 'claude'
  if (!(id in AIS)) throw new Error(`CURLYTAIL_AI is "${id}": it's claude or codex`)
  return AIS[id as AiId]
}

// The job goes with what's asked, so an asker that keeps its own models, or counts what's spent, knows which it is.
export function modelFor(job: Job): { job: Job; model?: string; effort: string } {
  const model = chosen.model || setting('CURLYTAIL_AI_MODEL')
  return { job, ...MODELS[job][currentAi().id], ...(model && { model }) }
}

// "Asking Claude", "Asking Codex": the step that says who's been asked.
export const askingStep = (rest = '') => `Asking ${currentAi().name}${rest}`
