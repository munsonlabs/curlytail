import { reactive } from 'vue'
import { type Face, type Fonts, fontFamilies, ownerOf } from '@curlytail/sdk/api'
import { type Client, fileAsBase64 } from '@curlytail/sdk/client'
import { type LibraryFonts, type LibraryFontsOf, madeOnce } from '@curlytail/editor/host'

type FontsClient = Pick<Client, 'fonts' | 'saveFonts' | 'addFont' | 'removeFont'>

// The made stylesheet keeps its address as its faces change, so a stamp of them makes the browser ask for it again.
function stampOf(faces: readonly Face[] = []) {
  const text = faces.map((face) => `${face.file}|${face.family}|${face.weight}|${face.style}`).join('\n')
  let hash = 0x811c9dc5
  for (let at = 0; at < text.length; at++) hash = Math.imul(hash ^ text.charCodeAt(at), 0x01000193)
  return (hash >>> 0).toString(36)
}

function fontsOf(client: FontsClient, library: string, origin: () => string): LibraryFontsOf {
  const state = reactive<{ fonts?: Fonts; problem?: string }>({})
  const taken = (answer: Fonts) => {
    state.fonts = answer
    state.problem = undefined
  }
  const madeStylesheet = () => (state.fonts?.css ? `${origin()}${state.fonts.css}` : undefined)
  return {
    fonts: () => state.fonts,
    problem: () => state.problem,
    families: () => fontFamilies(state.fonts?.faces ?? []),
    madeStylesheet,
    stylesheets() {
      const made = madeStylesheet()
      return [state.fonts?.url, made && `${made}?v=${stampOf(state.fonts?.faces)}`].filter((href): href is string => !!href)
    },
    // One that fails is said, and not kept as no fonts: the next read asks again.
    async read() {
      if (state.fonts) return
      try {
        taken((await client.fonts(library)) ?? {})
      } catch (error) {
        state.problem = (error as Error).message
      }
    },
    save: async (change) => taken(await client.saveFonts(library, change)),
    // One after another: the first the server refuses stops it, saying why.
    async add(files) {
      for (const file of files)
        taken(await client.addFont(library, file instanceof File ? { name: file.name, data: await fileAsBase64(file) } : file))
    },
    remove: async (file) => taken(await client.removeFont(library, file)),
  }
}

// A webview's are its library's.
export function libraryFonts(client: FontsClient, { origin }: { origin: () => string }): LibraryFonts {
  const once = madeOnce()
  return {
    of(library) {
      const owner = ownerOf(library)
      return once(owner, () => fontsOf(client, owner, origin))
    },
  }
}
