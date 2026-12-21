# editor/src/match

Which data a widget is for, as rules. Each rule reads a path and puts it to a test the path's type allows: what a list
contains, what a word or a number is, or whether it's set. It tests against a value, or is turned round with Not. All
must hold.

| File               | What it is                                                                         |
| ------------------ | ---------------------------------------------------------------------------------- |
| `MatchModal.vue`   | When the open widget draws, from the bottom bar, in pegboard's `EditorModal`       |
| `MatchFields.vue`  | A widget's match as rules (`v-model:rules`), joined by and                         |
| `MatchRule.vue`    | One rule: its path, its test, its value, and Not                                   |
| `IfField.vue`      | A node's `if`, or a variant's rule on the data, as rules over what it can read     |
| `conditions.ts`    | Rules to and from tests, values read as typed, and the tests each type allows      |
| `describeMatch.ts` | A match in words: “Data whose type is video and tags contains live”, or “Any data” |

**`MatchModal.vue`** edits the widget's name and its rules, applied together on Save.

**`MatchFields.vue`** offers the paths the samples have. Under the rules are Add a rule, and how many of the samples they
take.

**`MatchRule.vue`.** The path is a `SuggestInput` on a row of its own, with Remove. Under it are a `BaseSelect` of the
tests its type allows, a `BaseInput` for the value, and a `BaseSwitch` for Not.

**`IfField.vue`** is the Props card's Shown when. It reads what the node can read (`valuesInScope`).

- No rules means always, or what `none` says (a layout's Any page).
- One rule is the test. Several mean any of them (`{ any }`).
- Each can be changed or taken out, and one more added with Or.
- A test it can't edit is said in words, to take out.

**`conditions.ts`.** A value is read as typed: a number, `true`, or a list comma by comma. It also gives the paths in the
samples with their types, and a rule's tests as a list and back (`anyTests`, `testsWith`).

**`describeMatch.ts`** joins any of several tests by or. `matchSummary` says a match in a word or two (“video · not
live”, “any data”), as the switcher lists it.
