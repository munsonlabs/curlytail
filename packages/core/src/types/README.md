# core/src/types

The shapes every part of core shares. What each means for a user is on the
[Core concepts](https://curlytail-docs.pages.dev/core/concepts/overview) pages, and each type on its entry's API page.

| File            | Its types                                                                             |
| --------------- | ------------------------------------------------------------------------------------- |
| `index.ts`      | Every file below, re-exported, so a part imports from `../types` alone                |
| `widget.ts`     | A definition, its nodes, tests, style rules, variants, fetches, state and components  |
| `template.ts`   | A copy of a template widget or layout: where it came from, and its changes merged     |
| `blocks.ts`     | A block and its spec, slot rules, block events, a retired use and the embeds' options |
| `kit.ts`        | A kit, its themes and tokens, sources and locals, readers, fetching and its manifest  |
| `library.ts`    | A library, a publication and its index, and what loads one                            |
| `extensions.ts` | An extension's files, manifest and bundle, and a kit extended with them               |
| `formats.ts`    | A step, a feature, and what's read or upgraded                                        |
| `layouts.ts`    | A layout, its sections, slots and variants, and what's placed and drawn               |
| `admitting.ts`  | What's admitted, and the drafts brought up to the kit                                 |
| `vite-env.d.ts` | Lets TypeScript read `.vue` imports, a block's `spec` included                        |

## Changing it

- A problem is a sentence in its `message`, an error unless its `severity` is `warning`, never thrown.
- A type an entry exports is a row of that entry's `### Types` table in the docs; `npm run check:api` holds them.
