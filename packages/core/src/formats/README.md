# core/src/formats

A widget says its `version`. When Curlytail's format changes in a way an older widget would be misread by, the change
is a **step**: `{ from, to, changes }`. Each change is code: an `upgrade(value)` answering a new value without touching
the one it's given, and a `describe` sentence. For a user: in the docs,
[Changing a kit](https://curlytail-docs.pages.dev/core/concepts/changing-a-kit).

- Nothing published is ever rewritten. Every reader brings what it reads up through the steps as it reads it
  (`readDefinition`, `../definitions/read.ts`), so a widget published before a step still draws.
- One from a newer Curlytail isn't guessed at. It's left as it is, and validation refuses it with a sentence.

**A feature is a field an older reader would ignore and draw wrong**, where adding it changes no version (a layout's
full-width items, a section's band).

- What's published says the features it uses (`requires`).
- A reader refuses one naming a feature it doesn't know, with a sentence, rather than misdraw it.
- An app's build says the ones it knows (its manifest's `formats.features`), so a release is never sent to a build that
  doesn't.

A field an older reader can ignore and still draw right is neither a step nor a feature.

**A reader ships before its writer.** A step raises the version read (`FORMATS.definition.read`), but an editor goes on
writing the one before (`FORMATS.definition.write`) until the apps out there read the new one. So publishing never
sends an app a widget it can't read.

| File                 | What it does                                                                           |
| -------------------- | -------------------------------------------------------------------------------------- |
| `steps.ts`           | Any format's steps, and a value brought up through them                                |
| `definitionSteps.ts` | A widget's format: `DEFINITION_STEPS` (none yet), from `FIRST_DEFINITION_VERSION` (2)  |
| `definitions.ts`     | `DEFINITION_VERSION`, the newest read, and `upgradeDefinition(definition, { to })`     |
| `layoutSteps.ts`     | A layout's format: `LAYOUT_STEPS` (none yet), from `FIRST_LAYOUT_VERSION` (1)          |
| `layouts.ts`         | `LAYOUT_VERSION`, the newest layout read, and `upgradeLayout(layout, { to })`          |
| `featureList.ts`     | `FEATURES`, each `{ id, kind, describe, usedBy(value) }`, only ever appended           |
| `features.ts`        | Which features a value uses, which a reader doesn't know, and `withRequires`           |
| `index.ts`           | `FORMATS`: for a definition and a layout, the version read and written, and `features` |

**`steps.ts`.**

- `versionAfter`: the version the steps reach.
- `stepProblems`: each step must go up by one from where the last left off, and each change must be code with a
  sentence.
- `upgradeThrough`: a value brought up to `to`. It's the same value when it's there already, and left with a `problem`
  when it's newer or nothing brings it up.
- `versionIssue`: validation's sentence.

**`definitionSteps.ts`** also holds `WRITE_DEFINITION_VERSION`, the version an editor writes. Each step comes with a
fixture of each side in `test/formats/fixtures/` (`definition-v<n>.json`), which its test reads.

**`definitions.ts` and `layouts.ts`.** The newest version read is worked out from the steps. `upgradeDefinition` and
`upgradeLayout` bring a value up to it, or to the version written. `layoutSteps.ts` holds `WRITE_LAYOUT_VERSION`.

**`featureList.ts`.** A feature's `kind` is `definition` or `layout`. They're only ever appended, as a build names the
ones it knows by id, and `test/formats/features.spec.ts` pins them in order.

**`features.ts`.**

- `KNOWN_FEATURES`: this Curlytail's, by id.
- `featuresUsed(value, kind)`.
- `unknownFeatures(value, kind, known)`: those it says it `requires` (else uses) that `known` hasn't.
- `withRequires(value, kind)`: the value saying the ones it uses, for publishing.
- `featureIssue`: validation's sentence.
