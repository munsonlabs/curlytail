import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "Fonts to pick from, in `FontPicker`'s popover or sheet: a search over a list, each font named in itself. ↑ ↓ move through what's found, Enter picks; `pick(item)`.",
  props: {
    items: 'The fonts, each `{ name, stack }`.',
    value: 'The stack picked now, marked in the list.',
    label: 'Names the list for a screen reader.',
    autofocus: 'Puts the cursor in the search as it opens: not on a phone, where the keyboard would cover the list.',
    ui: "Classes for its parts, as `FontPicker`'s `ui` names them.",
  },
}
