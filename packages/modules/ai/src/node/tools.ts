import { pageCss, publicBytes, readSite } from '@munsonlabs/sitereader'
import { type Ask, askAi } from './models'

// What a route asks with: the AI answering, and what reads a website (sitereader's, which fetches only public
// addresses). Given others, a test stands in for the model, or reads a site served beside it.
export interface AiTools {
  ask: Ask
  site: {
    readSite: typeof readSite
    pageCss: typeof pageCss
    publicBytes: typeof publicBytes
  }
}

export const defaultTools: AiTools = { ask: askAi, site: { readSite, pageCss, publicBytes } }
