# core/src/types

The shapes every part of core shares. What each means for a user is on the
[Core concepts](https://curlytail-docs.pages.dev/core/concepts/overview) pages, and each type on its entry's API page.

| File            | What it is                                                     |
| --------------- | -------------------------------------------------------------- |
| `index.ts`      | Every shared type, in the groups below                         |
| `vite-env.d.ts` | Lets TypeScript read `.vue` imports, a block's `spec` included |

| Group              | Its types                                                                             |
| ------------------ | ------------------------------------------------------------------------------------- |
| A widget           | A definition, its nodes, tests, style rules, variants, tokens, state and components   |
| Blocks             | A block and its spec, slot rules, block events, a retired use and the embeds' options |
| A kit              | A kit, its themes and tokens, sources and locals, readers, icon sets and manifest     |
| A library          | A library, a publication and its index, and what loads one                            |
| Extensions         | An extension's files, manifest and bundle, and a kit extended with them               |
| Formats            | A step, a feature, and what's read or upgraded                                        |
| Layouts            | A layout, its sections, slots and variants, and what's placed and drawn               |
| Bringing things in | What's admitted, and the drafts brought up to the kit                                 |

## Changing it

- A problem is a sentence in its `message`, an error unless its `severity` is `warning`, never thrown.
- A type an entry exports is a row of that entry's `### Types` table in the docs; `npm run check:api` holds them.
