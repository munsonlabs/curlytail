# core/src/definitions/template

A copy of a template widget or layout: where it came from, what's changed in it and in its template since, and the two
merged. For a user: [Template updates](https://curlytail-docs.pages.dev/studio-package/the-studio/template-updates).

| File               | What it does                                                                        |
| ------------------ | ----------------------------------------------------------------------------------- |
| `fromTemplate.ts`  | A copy of a template widget or layout: where it came from, and what's changed since |
| `units.ts`         | A definition as units, one per node's or variant's prop, and back                   |
| `threeWay.ts`      | A base and two sides changed from it: what each changed, where they clash, merged   |
| `changeWords.ts`   | A change or a clash the three-way merge found, put into words                       |
| `templateMerge.ts` | An edited copy and its changed template widget, compared and merged on its base     |

## Changing it

- **A copy's `template`** goes wherever the draft does (saved, undone, kept in history), and a publication leaves it
  out, so a reader's app never gets it. `fingerprint` sorts keys at every level.
- Whether a copy is edited is compared as text, never by fingerprint, so no clash ever updates an edited copy.
- `threeWay.ts` works on units (`units.ts`), so one engine compares and merges a widget and a layout
  (`../../layouts/units.ts`). A clash unpicked goes the library's way.
- A draft that isn't a copy is a programmer's mistake, and `templateMerge.ts` throws.
