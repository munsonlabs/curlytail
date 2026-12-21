import type { MarkStep } from './MarkTrail.types'

// From the bottom left to the top right, three at each side of what it's behind, some half under its edge, each a
// different size and turn: wandering, as a walk does, rather than in a line. Each is where it was round a 40rem box.
export const WALK: readonly MarkStep[] = [
  { x: -0.03472, y: 1.0543, size: 82, turn: 30 },
  { x: 0.06713, y: 0.75066, size: 100, turn: 58 },
  { x: 0.00926, y: 0.22773, size: 90, turn: 36 },
  { x: 0.82407, y: 0.82657, size: 96, turn: 54 },
  { x: 0.92593, y: 0.38798, size: 104, turn: 34 },
  { x: 0.86574, y: -0.15182, size: 84, turn: 60 },
]
