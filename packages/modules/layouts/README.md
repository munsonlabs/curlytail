# @curlytail/layouts

Layouts for Curlytail, a module of the studio: a layout's sections and slots, edited by pure, variant-aware functions.

## Entries

| Entry | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.`   | The model, no Vue: slots added, removed, renamed and their fields set (`addSlot`, `removeSlot`, `renameSlot`, `setSlotField`, `setAt` for a size at one breakpoint), as a variant draws them (`effectiveSlot`, `isOverridden`); their order and section (`orderIn`, `moveSlot`, `moveToSection`, `moveSection`); sections added, repeated and their band set (`addSection`, `setRepeat`, `sectionStyle`, `setSectionStyle`, `removeSectionStyle`); variants (`addVariant`, `patchVariant`, `removeVariant`); which pages it's for and its full widths (`withMatchTest`, `setFullWidth`); the widgets a slot takes the items of (`addFillWidget`, `setFillOnly`, `removeFillWidget`, `fillWidgetsOf`, `fillWidgetLabel`); and what a band is offered (`bandColours`, `textColours`, `swatchOf`, `PADDINGS`, `CORNERS`, `stepOf`) |

Every edit is given a layout and returns a new one, never changing what it was given, so a panel, a drag and a key make
the same change and the editor keeps undo. One that can't be made returns the layout it was given, the same object: a
slot that isn't there, a name that's taken, a section moved past either end, or the last slot taken out. A layout that
passes `validateLayout` still does after any edit.

**In a variant** (its id given), a slot's fields land in the variant's `overrides`, its order in the variant's `order`,
and a section's band in an override found by the section's id, which a section without one is given. Sections, slots
added and removed, which pages it's for and its full widths are the base's, the same in every variant.
