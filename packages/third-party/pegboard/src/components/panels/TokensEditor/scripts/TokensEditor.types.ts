export type TokenKind = 'colour' | 'size' | 'font' | 'shadow' | 'gradient' | 'text'

export interface Token {
  /** Its name, as it's shown and searched (`accent`, `radius-md`). */
  name: string
  /** Worked out from its name and value when left out. */
  kind?: TokenKind
  /** What it's for, shown over its name. */
  description?: string
  /** Its value when the theme has none. */
  default?: string
  /** The group it's listed in, when the editor isn't given `groups`. */
  group?: string
  /** A size's units, the first the one a bare number is in. */
  units?: string[]
  /** A font's stack after the family picked, when it has none of its own. */
  fallback?: string
}

export interface TokenGroupRule {
  label: string
  test: (token: Token) => boolean
}

export interface TokenGroup {
  label: string
  tokens: Token[]
}

/** A font a font token is offered: a family's name, or a whole stack. */
export type TokenFont = string | { name: string; stack: string }

/** A token's value, keyed as `keyOf` keys it. */
export type TokenValues = Record<string, string>

/** Classes for `TokensEditor`'s parts, by their `data-slot`s. */
export interface TokensEditorUi {
  root?: string
  toolbar?: string
  search?: string
  changed?: string
  group?: string
  groupLabel?: string
  item?: string
  empty?: string
}

export interface TokensEditorProps {
  modelValue?: TokenValues
  tokens: Token[]
  base?: TokenValues
  keyOf?: (name: string) => string
  groups?: TokenGroupRule[]
  kindOf?: (token: Token, value?: string) => TokenKind
  fonts?: TokenFont[]
  swatches?: string[]
  colourOf?: (value: string) => string
  lightDark?: boolean
  scope?: string
  ui?: TokensEditorUi
}
