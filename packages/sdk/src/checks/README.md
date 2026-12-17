# sdk/src/checks

The `./checks` entry: a kit described and a widget's problems said, for whatever checks one outside the studio's
editor (a model writing widgets, the `curlytail` command). It imports core's `./editing` and its types, nothing else.

| File          | What it is                                                                                                                                                                                                  |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `describe.ts` | `describeKit(kit, { components })`: the kit as plain JSON, its blocks, sources, themes and tokens (Curlytail's, then the kit's own, `kit: true`), its icons, and the library's components last, keys sorted |
| `issues.ts`   | `formatIssue(problem, { severity, prefix })`: a problem as a line, where it is (`prefix`, `error`, `(variant …)`, `#node`) then what's wrong                                                                |
