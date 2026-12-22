# sdk/src/checks

The `./checks` entry: a kit described and a widget's problems said, for whatever checks a widget outside the
studio's editor, like a model writing widgets or the `curlytail` command. It imports core's `./editing` and its types,
nothing else.

| File          | What it is                                                                   |
| ------------- | ---------------------------------------------------------------------------- |
| `describe.ts` | `describeKit(kit, { components })`, the kit as plain JSON, its keys sorted   |
| `icons.ts`    | The names an icon set draws, and an icon it hasn't got said with the nearest |
| `issues.ts`   | `formatIssue(problem, { severity, prefix })`, a problem as a line            |

## Changing it

- `describeKit` sorts its keys, so the same kit describes the same.
- `sureIcon` answers only the icon it surely means (a plural, `<name>-simple`, its words in another order), never one
  only near. `nearestIcons` is for advice.
- `iconAdvice` leaves out a node drawn from an icon set of its own.
