/** How it comes in: `pop`, a mark springing in from small and turned; `rise`, words coming up as they fade in. */
export type EntranceMotion = 'pop' | 'rise'

export interface EntranceProps {
  motion?: EntranceMotion
  delay?: number
  as?: string
  ui?: { root?: string }
}
