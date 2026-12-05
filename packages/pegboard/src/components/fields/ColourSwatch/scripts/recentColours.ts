import { ref } from 'vue'
import { parseColour } from '../../../../utils/colour'

/** The colours picked lately that aren't named ones (a theme's), newest first: pickers offer them again. This visit only. */
export const recentColours = ref<string[]>([])

const KEEP = 8

/** Remembers a picked colour, when it's a colour of its own (hex or rgb), not a name or a token. */
export function rememberColour(value: string) {
  if (!parseColour(value)) return
  recentColours.value = [value, ...recentColours.value.filter((recent) => recent !== value)].slice(0, KEEP)
}
