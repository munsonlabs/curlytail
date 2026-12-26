import { PATHS, fillPath } from '../api/api'
import type { Face } from '../api/fonts'
import type { Client } from '../client/client'
import { bytesAsBase64 } from '../api/files'

interface UploadedImage {
  name: string
  file: string
  bytes: Uint8Array
}

interface UploadedFont extends Face {
  bytes: Uint8Array
}

// A library's images and fonts, with each file's bytes as it's published; `url`, a stylesheet the app has of its own.
export interface Uploads {
  images: UploadedImage[]
  fonts: { url?: string; faces: UploadedFont[] }
}

const ENDING = /\.[a-z0-9]+$/

// A file as the studio names an upload: ending as its type does.
export const isUploadedFile = (file: unknown): file is string => typeof file === 'string' && ENDING.test(file)

const ending = (file: string) => ENDING.exec(file)?.[0] ?? ''

// The name a file was uploaded with, without the fingerprint the studio added to it.
const uploadedName = (file: string) => file.replace(/\.[a-z0-9]{7}(\.[a-z0-9]+)$/, '$1')

export async function readUploads(client: Client, library: string): Promise<Uploads> {
  const read = (path: string) => client.requests.bytes('GET', path)
  const images: UploadedImage[] = []
  for (const { name, file, url } of await client.images(library)) images.push({ name, file, bytes: await read(url) })
  const { url, faces = [] } = await client.fonts(library)
  const fonts: UploadedFont[] = []
  for (const face of faces) fonts.push({ ...face, bytes: await read(fillPath(PATHS.publishedFont, { library, file: face.file })) })
  return { images, fonts: { ...(url && { url }), faces: fonts } }
}

// Uploaded again: the same bytes are the same file, so a widget's address of one still finds it. Images go oldest
// first, as the studio lists them newest first.
export async function addUploads(client: Client, library: string, { images, fonts }: Uploads): Promise<void> {
  for (const image of [...images].reverse())
    await client.addImage(library, { name: `${image.name}${ending(image.file)}`, data: bytesAsBase64(image.bytes) })
  for (const { file, family, weight, style, bytes } of fonts.faces)
    await client.addFont(library, { name: uploadedName(file), family, weight, style, data: bytesAsBase64(bytes) })
  if (fonts.url) await client.saveFonts(library, { url: fonts.url })
}
