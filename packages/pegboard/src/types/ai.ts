/** A thing to ask the AI: its text, or its text and its own icon. */
export type PromptSuggestion = string | { text: string; icon?: string }

export interface SuggestionItem {
  text: string
  icon: string
}

/** One step of an answer: what the AI is doing (`active`), did, or couldn't. `live` says how it's getting on while it's active. */
export interface PromptThreadStep {
  label: string
  state: 'active' | 'done' | 'failed'
  detail?: string
  live?: string
}

/** One request in a thread and how its answer went: running, done, failed or stopped, with its steps and a note. */
export interface PromptThreadEntry {
  id: string | number
  prompt: string
  status: 'running' | 'done' | 'failed' | 'stopped'
  /** When it was asked, and when it ended, in milliseconds. */
  at: number
  endedAt?: number
  /** What it was, over its answer: `New widgets`, `Changing Card`. */
  label?: string
  steps?: readonly PromptThreadStep[]
  note?: string
  /** What it changed, after its note, quieter. */
  summary?: string
  /** Whether a picture went with the request. */
  image?: boolean
}

/** Something to start from under a request: its title, a line on it, and its icon in its colour, or a site's own icon. */
export interface PromptStarter {
  id: string
  title: string
  description?: string
  icon?: string
  /** A colour its icon's tile is tinted with: `#4f7bff`. */
  color?: string
  /** A site it's about, whose own icon it shows. */
  site?: string
}
