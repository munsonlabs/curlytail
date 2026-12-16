import { FONT_FORMATS, type Face, PATHS, faceFromFileName, faceProblem, fill, fontsCss } from '@curlytail/sdk/api'
import { ServerError } from '@curlytail/sdk/server'
import { isObject } from '../problems/values'
import type { Fonts } from '../types/index'
import type { JsonFiles } from './json'
import { libraryFile, publishedFile } from './places'
import { acceptUpload, notForWebview, startsWith } from './uploads'

// A family in a few weights, not a foundry.
const MOST_FONT_BYTES = 2 * 1024 * 1024
const MOST_FACES = 40

export const FONT_FILE = /^[a-z0-9][a-z0-9-]{0,60}\.[a-z0-9]{7}\.(?:woff2|woff|ttf|otf)$/

const STARTS: Record<string, number[][]> = {
  woff2: [[0x77, 0x4f, 0x46, 0x32]],
  woff: [[0x77, 0x4f, 0x46, 0x46]],
  ttf: [
    [0x00, 0x01, 0x00, 0x00],
    [0x74, 0x72, 0x75, 0x65],
  ],
  otf: [[0x4f, 0x54, 0x54, 0x4f]],
}

const FONT_UPLOAD = {
  what: 'font',
  expected: 'A font is a .woff2, .woff, .ttf or .otf file.',
  formats: FONT_FORMATS,
  maxBytes: MOST_FONT_BYTES,
  isKind: (bytes: Uint8Array, ending: string) => startsWith(bytes, STARTS[ending]),
}

interface KeptFonts {
  url?: string
  faces: Face[]
}

type SentFace = Pick<Face, 'file'> & Partial<Record<'family' | 'weight' | 'style', unknown>>

// Each goes into the stylesheet as it's written, so what isn't a face's is refused here.
function checkedFace(face: SentFace): Face {
  const problem = faceProblem(face)
  if (problem) throw new ServerError(problem)
  const { file, family, weight, style } = face as Face
  return { file, family: family.trim(), weight, style }
}

export function fontStore({ storage, readJson, writeJson }: JsonFiles) {
  const record = (id: string) => libraryFile(id, 'fonts.json')
  const fileKey = (id: string, file: string) => publishedFile(id, `fonts/${file}`)
  const cssKey = (id: string) => publishedFile(id, 'fonts.css')

  const kept = async (id: string): Promise<KeptFonts> => ({ faces: [], ...(await readJson<Partial<KeptFonts>>(record(id), {})) })

  async function fonts(id: string): Promise<Fonts> {
    const { url, faces } = await kept(id)
    return { ...(url && { url }), ...(faces.length && { faces, css: fill(PATHS.publishedFontsCss, { library: id }) }) }
  }

  // The stylesheet is made again with every change, and goes with the last face.
  async function keep(id: string, { url, faces }: KeptFonts): Promise<Fonts> {
    await writeJson(record(id), { ...(url && { url }), ...(faces.length && { faces }) })
    if (faces.length) await storage.writeBytes(cssKey(id), new TextEncoder().encode(fontsCss(faces)), 'text/css')
    else await storage.remove(cssKey(id))
    return fonts(id)
  }

  // Files aren't added or taken away here: only the stylesheet's address, and what each kept file is a font of.
  async function saveFonts(id: string, sent: { url?: unknown; faces?: unknown }): Promise<Fonts> {
    notForWebview(id, 'fonts')
    if (sent.faces !== undefined && !Array.isArray(sent.faces)) throw new ServerError('Send the faces as a list.')
    const said = (sent.faces ?? []) as unknown[]
    const before = await kept(id)
    const faces = before.faces.map((face) => {
      const change = said.find((each) => isObject(each) && each.file === face.file)
      const { family, weight, style } = isObject(change) ? change : {}
      return checkedFace({ file: face.file, family: family ?? face.family, weight: weight ?? face.weight, style: style ?? face.style })
    })
    return keep(id, { url: sent.url === undefined ? before.url : (sent.url as string), faces })
  }

  // A face is guessed from the file's name, unless family, weight or style say otherwise.
  async function addFont(id: string, sent: unknown): Promise<Fonts> {
    notForWebview(id, 'fonts')
    const { name, file, bytes, ending } = acceptUpload(sent, FONT_UPLOAD)
    const before = await kept(id)
    if (before.faces.some((face) => face.file === file)) return fonts(id)
    if (before.faces.length >= MOST_FACES) throw new ServerError(`A library has at most ${MOST_FACES} font files.`)
    const guessed = faceFromFileName(name)
    const { family, weight, style } = isObject(sent) ? sent : {}
    const face = checkedFace({ file, family: family ?? guessed.family, weight: weight ?? guessed.weight, style: style ?? guessed.style })
    await storage.writeBytes(fileKey(id, file), bytes, FONT_FORMATS[ending].type)
    return keep(id, { url: before.url, faces: [...before.faces, face] })
  }

  async function removeFont(id: string, file: string): Promise<Fonts> {
    notForWebview(id, 'fonts')
    const before = await kept(id)
    if (!before.faces.some((face) => face.file === file)) throw new ServerError(`No font file ${file} here.`, 404)
    await storage.remove(fileKey(id, file))
    return keep(id, { url: before.url, faces: before.faces.filter((face) => face.file !== file) })
  }

  const fontFile = async (id: string, file: string) => (FONT_FILE.test(file) ? storage.readBytes(fileKey(id, file)) : undefined)

  const fontsStylesheet = (id: string) => storage.read(cssKey(id))

  return { fonts, saveFonts, addFont, removeFont, fontFile, fontsStylesheet }
}
