import type { Kit, TokenValues } from '../types'
import { tokenVars, widgetVars } from './tokens'

// The same kit back for the same vars, so a widget given it doesn't redraw as if its kit had changed.
const lastWithVars = new WeakMap<Kit, { vars: TokenValues; kit: Kit }>()

export function withVars(kit: Kit, vars: TokenValues | undefined): Kit {
  if (!vars || !Object.keys(vars).length) return kit
  const last = lastWithVars.get(kit)
  if (last?.vars === vars) return last.kit
  const over = widgetVars(vars)
  const themed = { ...kit, themes: kit.themes.map((theme) => ({ ...theme, values: { ...tokenVars(theme.values), ...over } })) }
  lastWithVars.set(kit, { vars, kit: themed })
  return themed
}
