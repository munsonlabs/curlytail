# kit/src/blocks

The kit's own blocks, `index.ts` defining each from its component and `spec`.

| File         | What it is                                                                                                                                          |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Kicker.vue` | `Kicker`, the line above a headline, in the Herald's way: its section in the accent, `Live` in the alert colour with a pulse, an opinion in italics |
| `index.ts`   | `kickerBlock`, and `sectionLabelBlock`: `SectionLabel`, the Herald's first kicker, its text alone, drawn by Kicker's component                      |

## Retiring a block

`SectionLabel` is `retired: 'Kicker'`. A widget published with it still draws, so no release out there breaks, but a
studio offers only Kicker for anything new, warns on each node still using it (`validateDefinition`) and lists where
(`retiredUses`), naming Kicker as what replaces it. Its type is never reused: a block retired is kept for as long as
anything published might use it.
