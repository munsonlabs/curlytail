import type { Kit, Scheme, Theme, TokenValues } from '../types'
import { kitTokenDefaults, tokenVars } from './tokens'

export const themeVars = (kit: Kit, theme: Theme, scheme: Scheme): TokenValues => ({
  'color-scheme': scheme,
  ...tokenVars(kitTokenDefaults(kit)),
  ...tokenVars(theme.values),
})
