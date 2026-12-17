import type { MarkStep } from './MarkTrail.types'

// From the bottom left to the top right, three at each side of what it's behind, some half under its edge, each a
// different size and turn: wandering, as a walk does, rather than in a line.
export const WALK: readonly MarkStep[] = [
  { x: -30, y: 250, size: 82, turn: 30 },
  { x: 58, y: 178, size: 100, turn: 58 },
  { x: 8, y: 54, size: 90, turn: 36 },
  { x: 712, y: 196, size: 96, turn: 54 },
  { x: 800, y: 92, size: 104, turn: 34 },
  { x: 748, y: -36, size: 84, turn: 60 },
]
