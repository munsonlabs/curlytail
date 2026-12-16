import { reactive } from 'vue'
import { type Fonts, fontFamilies } from '@curlytail/sdk/api'
import type { Client } from '@curlytail/sdk/client'
import type { LibraryFonts } from '@curlytail/editor/host'

export function libraryFonts(client: Pick<Client, 'fonts'>, { origin }: { origin: () => string }): LibraryFonts {
  const fonts = reactive<Record<string, Fonts>>({})
  return {
    fontsOf: (library) => fonts[library],
    familiesOf: (library) => fontFamilies(fonts[library]?.faces ?? []),
    stylesheetsOf(library) {
      const { url, css } = fonts[library] ?? {}
      return [url, css && `${origin()}${css}`].filter((href): href is string => !!href)
    },
    async readFonts(library) {
      if (library in fonts) return
      fonts[library] = (await client.fonts(library).catch(() => undefined)) ?? {}
    },
  }
}
