import type { Kit, Theme, TokenValues } from '../types'
import { kitTokenDefaults, tokenVars } from './tokens'

export const findTheme = (kit: Kit, id: string | undefined): Theme => kit.themes.find((theme) => theme.id === id) ?? kit.themes[0]!

export const themeVars = (kit: Kit, themeId: string | undefined): TokenValues => ({
  ...tokenVars(kitTokenDefaults(kit)),
  ...tokenVars(findTheme(kit, themeId).values),
})
