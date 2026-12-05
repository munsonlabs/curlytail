import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'One shortcut in `ShortcutsSheet`: its label and keys, and with `rebindable` its keys as a button that records the next keys pressed, and a button putting its own back once it has others.',
  props: {
    item: 'The shortcut, `{ keys, label, id? }`.',
    bindings: 'Where the keys given are kept, as `useKeyBindings` makes it.',
    rebindable: 'Lets the person give it other keys.',
    shortcuts: 'Every shortcut in the sheet, with its keys as they are now, to find which already has the keys pressed.',
    ui: "Classes for its parts, as `ShortcutsSheet`'s `ui` names them.",
  },
}
