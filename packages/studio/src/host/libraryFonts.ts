import { reactive } from 'vue'
import { type Face, type Fonts, fontFamilies } from '@curlytail/sdk/api'
import { type Client, fileAsBase64 } from '@curlytail/sdk/client'
import type { LibraryFonts } from '@curlytail/editor/host'

type FontsClient = Pick<Client, 'fonts' | 'saveFonts' | 'addFont' | 'removeFont'>

// The made stylesheet keeps its address as its faces change, so a stamp of them makes the browser ask for it again.
function stampOf(faces: readonly Face[] = []) {
  const text = faces.map((face) => `${face.file}|${face.family}|${face.weight}|${face.style}`).join('\n')
  let hash = 0x811c9dc5
  for (let at = 0; at < text.length; at++) hash = Math.imul(hash ^ text.charCodeAt(at), 0x01000193)
  return (hash >>> 0).toString(36)
}

export function libraryFonts(client: FontsClient, { origin }: { origin: () => string }): LibraryFonts {
  const fonts = reactive<Record<string, Fonts>>({})
  const taken = (library: string, answer: Fonts) => void (fonts[library] = answer)
  const madeStylesheet = (library: string) => {
    const css = fonts[library]?.css
    return css ? `${origin()}${css}` : undefined
  }
  return {
    fontsOf: (library) => fonts[library],
    familiesOf: (library) => fontFamilies(fonts[library]?.faces ?? []),
    madeStylesheet,
    stylesheetsOf(library) {
      const made = madeStylesheet(library)
      return [fonts[library]?.url, made && `${made}?v=${stampOf(fonts[library]?.faces)}`].filter((href): href is string => !!href)
    },
    async readFonts(library) {
      if (library in fonts) return
      taken(library, (await client.fonts(library).catch(() => undefined)) ?? {})
    },
    saveFonts: async (library, change) => taken(library, await client.saveFonts(library, change)),
    // One after another: the first the server refuses stops it, saying why.
    async addFonts(library, files) {
      for (const file of files)
        taken(library, await client.addFont(library, file instanceof File ? { name: file.name, data: await fileAsBase64(file) } : file))
    },
    removeFont: async (library, file) => taken(library, await client.removeFont(library, file)),
  }
}
