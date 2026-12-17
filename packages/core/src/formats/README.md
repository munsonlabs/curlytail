# core/src/formats

A widget says its `version`. When Curlytail's format changes in a way an older widget would be misread by, the change
is a **step**: `{ from, to, changes }`, each change code, an `upgrade(value)` answering a new value without touching
the one it's given, and a `describe` sentence. Nothing published is ever rewritten: every reader brings what it reads up
through the steps as it reads it (`readDefinition`, `../definitions/read.ts`), so a widget published before a step still
draws. One from a newer Curlytail isn't guessed at: it's left as it is, and validation refuses it with a sentence.

**A feature is a field an older reader would ignore and draw wrong**, where adding it changes no version (a layout's
full-width items, a section's band). What's published says the features it uses (`requires`); a reader refuses one
naming a feature it doesn't know, with a sentence, rather than misdraw it; and an app's build says the ones it knows (its
manifest's `formats.features`), so a release is never sent to a build that doesn't. A field an older reader can ignore
and still draw right is neither a step nor a feature.

**A reader ships before its writer.** A step raises the version read (`FORMATS.definition.read`), but an editor goes on
writing the one before (`FORMATS.definition.write`) until the apps out there read the new one, so publishing never
sends an app a widget it can't read.

| File                 | What it does                                                                                                                                                                                                                                                                                                                                         |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `steps.ts`           | Any format's steps: `versionAfter`, the version they reach; `stepProblems`, each going up by one from where the last left off, each change code with a sentence; `upgradeThrough`, a value brought up to `to`, the same value when it's there, left with a `problem` when it's newer or nothing brings it up; `versionIssue`, validation's sentence. |
| `definitionSteps.ts` | A widget's format: `DEFINITION_STEPS` (none yet), from `FIRST_DEFINITION_VERSION` (2), and `WRITE_DEFINITION_VERSION`, the version an editor writes. Each step comes with a fixture of each side in `test/formats/fixtures/` (`definition-v<n>.json`), which its test reads.                                                                         |
| `definitions.ts`     | `DEFINITION_VERSION`, the newest read, worked out from the steps, and `upgradeDefinition(definition, { to })`, up to it or to the version written.                                                                                                                                                                                                   |
| `layoutSteps.ts`     | A layout's format: `LAYOUT_STEPS` (none yet), from `FIRST_LAYOUT_VERSION` (1), and `WRITE_LAYOUT_VERSION`.                                                                                                                                                                                                                                           |
| `layouts.ts`         | `LAYOUT_VERSION`, the newest layout read, worked out from its steps, and `upgradeLayout(layout, { to })`, up to it or to the version written.                                                                                                                                                                                                        |
| `featureList.ts`     | `FEATURES`, each `{ id, kind, describe, usedBy(value) }`, `kind` a `definition` or a `layout`: only ever appended, as a build names the ones it knows by id, and `test/formats/features.spec.ts` pins them in order.                                                                                                                                 |
| `features.ts`        | `KNOWN_FEATURES`, this Curlytail's by id; `featuresUsed(value, kind)`; `unknownFeatures(value, kind, known)`, those it says it `requires` (else uses) that `known` hasn't; `withRequires(value, kind)`, the value saying the ones it uses, for publishing; `featureIssue`, validation's sentence.                                                    |
| `index.ts`           | `FORMATS`: for a definition and a layout, the version read and the version written, and `features`, the ones known.                                                                                                                                                                                                                                  |
