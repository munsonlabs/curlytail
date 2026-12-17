import type { AiGuide } from '../types/index'

// The app's examples for the AI's rules (its `ai.guide`), each in its own words by name (`{ bindPath: 'story.title' }`):
// kept as given when each is text, so the rules stay general and the examples are the app's.
export function checkedGuide(guide: unknown): AiGuide | undefined {
  if (guide === undefined) return undefined
  if (typeof guide !== 'object' || guide === null || Array.isArray(guide)) throw new Error('[curlytail] ai.guide is the AI’s examples by name')
  for (const [name, text] of Object.entries(guide)) if (typeof text !== 'string') throw new Error(`[curlytail] ai.guide’s ${name} is text`)
  return guide as AiGuide
}
