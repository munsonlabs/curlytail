import { type AskClaudeOptions, askClaude, askCodex } from '../own-login'
import { type AiId, type Ask, currentAi } from './models'

// What asks each AI on this machine's own login: Claude Code, always told the model and effort, which every job here
// has; and Codex.
const ASKERS: Record<AiId, Ask> = {
  claude: (options, signal) => askClaude(options as AskClaudeOptions, signal),
  codex: askCodex,
}

// Asks the AI answering, the same request either way.
export const askAi: Ask = (options, signal) => ASKERS[currentAi().id](options, signal)
