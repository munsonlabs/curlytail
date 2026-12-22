# core/src/formats

A widget's and a layout's versions: the steps that bring an older one up, the features an older reader would misdraw,
and the versions read and written. For a user:
[Changing a kit](https://curlytail-docs.pages.dev/core/concepts/changing-a-kit).

| File                  | What it does                                                                                                          |
| --------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `steps.ts`            | Any format's steps, and a value brought up through them                                                               |
| `definitionSteps.ts`  | A widget's format: `DEFINITION_STEPS` (none yet), from `FIRST_DEFINITION_VERSION` (2), and `WRITE_DEFINITION_VERSION` |
| `definitionFormat.ts` | `DEFINITION_VERSION`, the newest read, and `upgradeDefinition(definition, { to })`                                    |
| `layoutSteps.ts`      | A layout's format: `LAYOUT_STEPS` (none yet), from `FIRST_LAYOUT_VERSION` (1), and `WRITE_LAYOUT_VERSION`             |
| `layoutFormat.ts`     | `LAYOUT_VERSION`, the newest layout read, and `upgradeLayout(layout, { to })`                                         |
| `featureList.ts`      | `FEATURES`, each `{ id, kind, describe, usedBy(value) }`, only ever appended                                          |
| `features.ts`         | Which features a value uses, which a reader doesn't know, and `withRequires`                                          |
| `index.ts`            | `FORMATS`: for a definition and a layout, the version read and written, and `features`                                |

## Changing it

- **A step** is `{ from, to, changes }`, each change an `upgrade(value)` that never touches what it's given and a
  `describe` sentence. Each step goes up by one, and comes with a fixture of each side in `test/formats/fixtures/`.
- **Nothing published is ever rewritten.** Every reader brings what it reads up as it reads it (`readDefinition`). One
  from a newer Curlytail isn't guessed at: it's left as it is, and validation refuses it in a sentence.
- **A reader ships before its writer.** A step raises the version read at once, but an editor goes on writing the one
  before (`WRITE_DEFINITION_VERSION`, `WRITE_LAYOUT_VERSION`) until the apps out there read the new one.
- **A feature** is a field an older reader would ignore and draw wrong, where adding it changes no version. What's
  published says the ones it uses (`requires`), a reader refuses one it doesn't know, and a build's manifest names
  those it knows, so a release is never sent to a build that doesn't.
- Features are only ever appended, as builds name them by id. `test/formats/features.spec.ts` pins them in order.
- A field an older reader can ignore and still draw right is neither a step nor a feature.
