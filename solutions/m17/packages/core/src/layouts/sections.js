/** A layout's sections, top to bottom. */
export const sectionsOf = (layout) => layout.sections ?? []

/** Every slot of a layout, section by section. */
export const allSlots = (layout) => sectionsOf(layout).flatMap((section) => section.slots ?? [])
