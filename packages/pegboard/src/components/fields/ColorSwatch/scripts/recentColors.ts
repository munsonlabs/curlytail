import { ref } from 'vue'
import { parseColor } from '../../../../utils/color'

/** The colors picked lately that aren't named ones (a theme's), newest first: pickers offer them again. This visit only. */
export const recentColors = ref<string[]>([])

const KEEP = 8

/** Remembers a picked color, when it's a color of its own (hex or rgb), not a name or a token. */
export function rememberColor(value: string) {
  if (!parseColor(value)) return
  recentColors.value = [value, ...recentColors.value.filter((recent) => recent !== value)].slice(0, KEEP)
}
