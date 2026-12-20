import type { LayoutDefinition } from '@curlytail/core'

export const relatedLayout: LayoutDefinition = {
  version: 1,
  id: 'related-stories',
  kind: 'layout',
  name: 'Related stories',
  columns: 12,
  sections: [
    { id: 'top', slots: [{ id: 'first', span: { sm: 12, md: 12, lg: 12 }, fill: { take: 1 }, widget: 'related-card' }] },
    { id: 'rest', repeat: true, slots: [{ id: 'more', span: { sm: 12, md: 6, lg: 4 }, fill: { take: 1 }, widget: 'related-card' }] },
  ],
}

export const storyPageLayouts: LayoutDefinition[] = [relatedLayout]
