# core/test

Core's specs, read through its entries: a spec sits in the folder of the `src/` part it drives.

| Where                                                      | What it holds                                                            |
| ---------------------------------------------------------- | ------------------------------------------------------------------------ |
| `blocks/`, `components/`, `definitions/`, `extensions/`    | The specs of that `src/` folder                                          |
| `formats/`, `kit/`, `layouts/`, `library/`, `render/`      | The same, `formats/fixtures/` holding each format step's two sides       |
| `template/`, `theme/`                                      | `src/definitions/template/`'s specs, and `src/theme/`'s                  |
| `icon/`, `optional/`                                       | The optional entries: `./icon`, and `./embeds`, `./forms`, `./carousel`… |
| `browser/`                                                 | What needs a real browser, in Chromium and WebKit, with its `fixtures/`  |
| `entries.spec.ts`, `definitions.spec.ts`, `shared.spec.ts` | The entries themselves: their names, and the modules they share          |
| `fixtures.ts`                                              | A widget, and a publication served and loaded, the specs share           |

A new spec goes beside the others of its `src/` folder, named for what it checks. The root is only for the entries.
