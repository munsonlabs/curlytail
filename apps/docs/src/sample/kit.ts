import { createKit, darkTheme, defineBlock, defineSource, lightTheme } from '@curlytail/core'
import Difficulty, { spec } from './Difficulty.vue'
import type { Recipe } from './recipe'

const recipe = defineSource<Recipe>({
  id: 'recipe',
  fields: { title: { type: 'string' }, photo: { type: 'string' }, minutes: { type: 'number' }, level: { type: 'string' } },
  setup: ({ data }) => data,
})

export const kit = createKit({
  id: 'recipes',
  sources: [recipe],
  blocks: [defineBlock({ ...spec, component: Difficulty })],
  themes: [lightTheme, darkTheme],
})
