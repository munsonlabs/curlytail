// The app's examples for the AI's rules, by name (`{ bindPath: 'story.title' }`): its `ai.guide`.
export type AiGuide = Record<string, string>

// A library scored for some data, to compare one build with another.
export interface LibraryScore {
  widgets: number
  components: number
  componentUses: number
  variants: number
  samplesDrawn: number
  samples: number
  kindsDrawn: number
  kinds: number
  repeatedPieces: number
}
