import type { LookOrigin, TemplateSide, TokenUpdate, TokenValues } from '@curlytail/core'
import { lookOrigin, updateLook } from '@curlytail/core/editing'

export interface TakenLook {
  vars: TokenValues
  origin: LookOrigin
}

// The template's look, taken: the library's own tokens as `picks` leave them (a clash picked for the template's left to
// follow it), and the template's look now as the one it last took. Whoever takes it saves the two together.
export const takenLook = (
  vars: TokenValues,
  updates: readonly TokenUpdate[],
  template: TokenValues,
  picks: Readonly<Record<string, TemplateSide>> = {},
): TakenLook => ({ vars: updateLook(vars, updates, picks), origin: lookOrigin(template) })
