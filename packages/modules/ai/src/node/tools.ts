import { pageCss, publicBytes, readSite } from '../site'
import type { SiteReader } from '../site/site'
import { askAi } from './askers'
import type { Ask } from './models'

// What a route asks with: the AI answering, and what reads a website (`../site/`, which fetches only public
// addresses). Given others, a test stands in for the model, or reads a site served beside it, and the API asks the
// Claude API and reads a site with a Worker's fetch (`../hosted/`).
export interface AiTools {
  ask: Ask
  site: SiteReader
}

export const defaultTools: AiTools = { ask: askAi, site: { readSite, pageCss, publicBytes } }
