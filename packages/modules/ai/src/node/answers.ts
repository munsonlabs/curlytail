import type { CallName } from '../calls'
import { generateBlock } from './blocks'
import { changeWidget } from './change'
import { generateLayout } from './layout'
import { generateSample } from './sample'
import { extractTheme } from './theme'
import type { AiTools } from './tools'
import { generateWidgets } from './widgets'

// What answers each of the AI's calls, by the name the studio asks it by: nothing here needs Node, so the routes on
// this machine (`routes.ts`) and the API's own (`../hosted/`) answer with the same.

export type Answer = (
  body: never,
  signal: AbortSignal | undefined,
  progress: ((fields: { step: string }) => void) | undefined,
  tools: AiTools,
) => Promise<unknown>

export const ANSWERS: Record<CallName, Answer> = {
  changeWidget,
  generateWidgets,
  extractTheme,
  generateSample,
  generateLayout,
  generateBlock,
}
