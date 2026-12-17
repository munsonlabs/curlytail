import { hashText } from '@curlytail/core/definitions'
import type { LayoutDefinition, LibraryIndex } from '@curlytail/core'
import type { ReleaseLook } from '../types/index'

const hashOf = (value: unknown) => hashText(JSON.stringify(value))

// The same tokens in another order are the same theme.
const sortedVars = (vars: object | undefined) => Object.fromEntries(Object.entries(vars ?? {}).sort(([one], [other]) => one.localeCompare(other)))

export const lookOf = (index: LibraryIndex, layouts: readonly LayoutDefinition[]): ReleaseLook => ({
  theme: hashOf(sortedVars(index.vars)),
  icons: hashOf(index.icons ?? {}),
  layouts: hashOf(layouts),
  extensions: hashOf(index.extensions ?? []),
})

// A widget's file is named by its content's hash (`widgets/card.k3x9a.json`): the same widget, the same hash.
export const fileHash = (file: string) => /\.([a-z0-9]+)\.json$/.exec(file)?.[1] ?? file
