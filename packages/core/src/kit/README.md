# core/src/kit

What an app plugs in. A **kit** is a plain value, never a registry: its `sources` (what bindings read, by id) and its
`blocks` (the built-ins and the app's own), so two kits can share a page and a test makes its own.

| File               | What it does                                                                                                                                                                                                                                        |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createKit.ts`     | `createKit(options)` checks and builds a kit: each source checked, ids unique and none a name a widget reads itself (`RESERVED_SOURCES`), each block with a type and a component and none a built-in's name. `extendKit` makes a new kit with more. |
| `checkedSource.ts` | `checkedSource(source, what)`: a source as a kit keeps it, or a `[curlytail] …` sentence thrown for what's wrong with it                                                                                                                            |
| `provide.ts`       | `provideKit(kit, context)` makes a kit, and its context, the default for every `<Widget>` below; `injectKit` and `injectContext` read them back                                                                                                     |

A kit is written by a programmer, so a mistake in it throws as it's made, not when a widget draws. Its lookups have no
prototype, so `sources.toString` is no source.
