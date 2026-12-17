import { type AskClaudeOptions, type AskOptions, askClaude, askCodex } from '@munsonlabs/ghostwriter'

// Which AI answers, which model each job is asked of and how hard it thinks: one table, so moving a job to another
// model is one line. Claude Code unless `CURLYTAIL_AI` is `codex`, whose models are left to its own default;
// `CURLYTAIL_AI_MODEL` names one model for every job instead, each keeping its effort.

export type Ask = (options: AskOptions, signal?: AbortSignal) => Promise<unknown>

export const AIS = {
  // Claude Code is always told the model and effort, which every job here has.
  claude: { id: 'claude', name: 'Claude', ask: ((options, signal) => askClaude(options as AskClaudeOptions, signal)) as Ask },
  codex: { id: 'codex', name: 'Codex', ask: askCodex as Ask },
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

// What a command tells it to ask, over `CURLYTAIL_AI` and `CURLYTAIL_AI_MODEL`: the AI, and one model for every job.
export function chooseAi(choice: { ai?: string; model?: string }) {
  chosen = choice
}

// The AI answering: the one chosen, else `CURLYTAIL_AI`'s, Claude when it names none; one it doesn't know is said, as
// the answer to what asked.
export function currentAi() {
  const id = chosen.ai || process.env.CURLYTAIL_AI || 'claude'
  if (!(id in AIS)) throw new Error(`CURLYTAIL_AI is "${id}": it's claude or codex`)
  return AIS[id as AiId]
}

export function modelFor(job: Job): { model?: string; effort: string } {
  const model = chosen.model || process.env.CURLYTAIL_AI_MODEL
  return { ...MODELS[job][currentAi().id], ...(model && { model }) }
}

// Asks the AI answering, the same request either way.
export const askAi: Ask = (options, signal) => currentAi().ask(options, signal)

// "Asking Claude", "Asking Codex": the step that says who's been asked.
export const askingStep = (rest = '') => `Asking ${currentAi().name}${rest}`
