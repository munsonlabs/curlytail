# editor/src/match

Which data a widget is for, as rules: each reads a path, puts it to a test the path's type allows (what a list
contains, what a word or a number is, whether it's set), against a value, or turned round with Not; all must hold.

| File               | What it is                                                                                                                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `MatchModal.vue`   | When the open widget draws, from the bottom bar: its name and its rules, in pegboard's `EditorModal`, applied together on Save                                                                               |
| `MatchFields.vue`  | A widget's match as rules (`v-model:rules`), offered the paths the samples have; read back in words, each rule saying how many samples it takes, and under them which samples the whole takes and which none |
| `MatchRule.vue`    | One rule: a `SuggestInput` for the path, a `BaseSelect` of the tests its type allows, a `BaseInput` for the value, a `BaseSwitch` for Not, and Remove                                                        |
| `IfField.vue`      | A node's `if` as one rule over what the node can read (`valuesInScope`), none being always: the Props panel's Shown when                                                                                     |
| `conditions.ts`    | Rules to and from tests, a value read as typed (a number, `true`, a list comma by comma), the tests each type allows, and the paths in the samples with their types                                          |
| `describeMatch.ts` | A match in words: “Data whose type is video and tags contains live”, or “Any data”                                                                                                                           |
