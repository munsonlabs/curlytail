import type { LayoutDefinition, LayoutSection, LayoutSlot } from '../types'

export const sectionsOf = (layout: Pick<LayoutDefinition, 'sections'>): LayoutSection[] => layout.sections ?? []

export const allSlots = (layout: Pick<LayoutDefinition, 'sections'>): LayoutSlot[] => sectionsOf(layout).flatMap((section) => section.slots)
