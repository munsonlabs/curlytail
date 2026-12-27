import type { RunEntry } from './runLog'

// A one-click follow-up on an answer: what its chip says, and what it asks.
export interface Refinement {
  label: string
  icon: string
  prompt: string
}

// Only a change to a widget is asked about again on top of what it made: new widgets, a layout or a look are tried
// again whole, with Try another.
const REFINEMENTS: Partial<Record<RunEntry['mode'], readonly Refinement[]>> = {
  change: [
    { label: 'Simpler', icon: 'i-lucide-minus', prompt: 'Make it simpler: fewer pieces and less decoration.' },
    { label: 'More space', icon: 'i-lucide-move-horizontal', prompt: 'Give it more space: more padding round it and gaps between its pieces.' },
    {
      label: 'Match the theme',
      icon: 'i-lucide-palette',
      prompt: 'Match the theme: use the kit’s design tokens in place of fixed colours, sizes and fonts.',
    },
    { label: 'Bolder', icon: 'i-lucide-bold', prompt: 'Make it bolder: stronger contrast and a clearer order of what to read first.' },
  ],
}

// The follow-ups an answer offers: on the latest, once it's done, unless it was discarded or replaced.
export function refinementsFor(entry: RunEntry, entries: readonly RunEntry[]): readonly Refinement[] {
  const latest = entries.at(-1)?.id === entry.id
  const standing = entry.status === 'done' && (!entry.decision || entry.decision === 'kept')
  return latest && standing ? (REFINEMENTS[entry.mode] ?? []) : []
}
