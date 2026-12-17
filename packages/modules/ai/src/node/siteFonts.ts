import { type FontFaceFile, firstFamily } from '@munsonlabs/sitereader'
import type { FontUpload } from '@curlytail/sdk/client'
import type { AiTools } from './tools'

// The font files a matched look needs, copied from the site: for each family its font tokens start with, the site's
// own files, as a library takes an upload.

const FONT_TOKENS = ['--w-font', '--w-font-heading']
// As a library keeps them: a file over this is refused there, and a look needs only its few everyday faces.
const MOST_FONT_BYTES = 2 * 1024 * 1024
const MOST_FONTS = 8

// The site's faces of the families `vars` draws with, the upright ones first, so a list cut short keeps the most used.
export function facesFor(vars: Record<string, string>, faces: readonly FontFaceFile[]): FontFaceFile[] {
  const wanted = FONT_TOKENS.map((token) => firstFamily(vars[token] ?? '').toLowerCase()).filter(Boolean)
  return faces
    .filter((face) => wanted.includes(face.family.toLowerCase()))
    .sort((a, b) => Number(a.style !== 'normal') - Number(b.style !== 'normal'))
    .slice(0, MOST_FONTS)
}

async function copied(face: FontFaceFile, { site }: AiTools, signal?: AbortSignal): Promise<FontUpload> {
  const { bytes } = await site.publicBytes(face.url, signal, MOST_FONT_BYTES)
  const { family, weight, style, ending } = face
  return { name: `${family} ${weight} ${style}.${ending}`, family, weight, style, data: Buffer.from(bytes).toString('base64') }
}

// Those faces' files, fetched: one that can't be had is left out, and the look falls back to the rest of its stack.
export async function fontsFor(vars: Record<string, string>, faces: readonly FontFaceFile[], tools: AiTools, signal?: AbortSignal) {
  const fonts = await Promise.all(facesFor(vars, faces).map((face) => copied(face, tools, signal).catch(() => undefined)))
  return fonts.filter((font) => font !== undefined)
}
