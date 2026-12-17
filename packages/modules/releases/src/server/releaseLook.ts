import { hashText } from '@curlytail/core/definitions'
import type { LayoutDefinition, LibraryIndex } from '@curlytail/core'
import { iconsText, themeText } from '../look'
import type { ReleaseLook } from '../types/index'

const hashOf = (value: unknown) => hashText(JSON.stringify(value))

export const lookOf = (index: LibraryIndex, layouts: readonly LayoutDefinition[]): ReleaseLook => ({
  theme: hashText(themeText(index.vars)),
  icons: hashText(iconsText(index.icons)),
  layouts: hashOf(layouts),
  extensions: hashOf(index.extensions ?? []),
})

// A widget's file is named by its content's hash (`widgets/card.k3x9a.json`): the same widget, the same hash.
export const fileHash = (file: string) => /\.([a-z0-9]+)\.json$/.exec(file)?.[1] ?? file
