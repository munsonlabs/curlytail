# core/src/formats

A widget says its `version`. When Curlytail's format changes in a way an older widget would be misread by, the change
is a **step**: `{ from, to, changes }`, each change code, an `upgrade(value)` answering a new value without touching
the one it's given, and a `describe` sentence. Nothing published is ever rewritten: every reader brings what it reads up
through the steps as it reads it (`readDefinition`, `../definitions/read.ts`), so a widget published before a step still
draws. One from a newer Curlytail isn't guessed at: it's left as it is, and validation refuses it with a sentence.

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
| `index.ts`           | `FORMATS`: for a definition and a layout, the version read and the version written.                                                                                                                                                                                                                                                                  |
