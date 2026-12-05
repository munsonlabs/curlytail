import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "Icons to pick from, in `IconPicker`'s popover or sheet: a search over a grid of tiles. Enter picks the name typed, when that can be used, or else the first found; ↓ goes into the grid, and the arrows move through it.",
  props: {
    items: 'The icons, each `{ name, tags, mark?, markLabel? }`.',
    value: 'The name picked now, marked in the grid.',
    placeholder: "What the search says before anything's typed.",
    typedName: "Names that may be typed in though they aren't listed; none when left out.",
    limit: 'The most it shows at once: a search finds the rest.',
    loading: 'Says the icons are still coming, while none are found.',
    loadingLabel: "What it says while they're coming.",
    note: 'A line beneath the grid.',
    autofocus: 'Puts the cursor in the search as it opens: not on a phone, where the keyboard would cover the grid.',
    ui: "Classes for its parts, as `IconPicker`'s `ui` names them.",
  },
}
