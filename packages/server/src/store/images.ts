import { IMAGE_FORMATS, PATHS, fill, imageName } from '@curlytail/sdk/api'
import { ServerError } from '@curlytail/sdk/server'
import type { Image, KeptImage } from '../types/index'
import type { JsonFiles } from './json'
import { libraryFile, publishedFile } from './places'
import { acceptUpload, notForWebview, startsWith } from './uploads'

// Logos and artwork, not a photo library.
const MOST_IMAGE_BYTES = 5 * 1024 * 1024
const MOST_IMAGES = 200

export const IMAGE_FILE = /^[a-z0-9][a-z0-9-]{0,60}\.[a-z0-9]{7}\.(?:png|jpe?g|gif|webp|avif|svg)$/

const ascii = (text: string) => Array.from(new TextEncoder().encode(text))

const JPEG = [[0xff, 0xd8, 0xff]]

const STARTS_AS: Record<string, (bytes: Uint8Array) => boolean> = {
  png: (bytes) => startsWith(bytes, [[0x89, 0x50, 0x4e, 0x47]]),
  jpg: (bytes) => startsWith(bytes, JPEG),
  jpeg: (bytes) => startsWith(bytes, JPEG),
  gif: (bytes) => startsWith(bytes, [ascii('GIF8')]),
  webp: (bytes) => startsWith(bytes, [ascii('RIFF')]) && startsWith(bytes, [ascii('WEBP')], 8),
  avif: (bytes) => startsWith(bytes, [ascii('ftyp')], 4) && startsWith(bytes, [ascii('avif'), ascii('avis')], 8),
  svg: (bytes) => /<svg[\s>]/i.test(new TextDecoder().decode(bytes.subarray(0, 2048))),
}

const IMAGE_UPLOAD = {
  what: 'image',
  expected: 'An image is a .png, .jpg, .gif, .webp, .avif or .svg file.',
  formats: IMAGE_FORMATS,
  maxBytes: MOST_IMAGE_BYTES,
  isKind: (bytes: Uint8Array, ending: string) => STARTS_AS[ending](bytes),
}

export function imageStore({ storage, readJson, writeJson }: JsonFiles) {
  const record = (id: string) => libraryFile(id, 'images.json')
  const fileKey = (id: string, file: string) => publishedFile(id, `images/${file}`)
  const kept = (id: string) => readJson<KeptImage[]>(record(id), [])

  const images = async (id: string): Promise<Image[]> =>
    (await kept(id)).map((image) => ({ ...image, url: fill(PATHS.publishedImage, { library: id, file: image.file }) }))

  async function addImage(id: string, sent: unknown): Promise<Image[]> {
    notForWebview(id, 'images')
    const { name, file, bytes, ending } = acceptUpload(sent, IMAGE_UPLOAD)
    const all = await kept(id)
    if (all.some((image) => image.file === file)) return images(id)
    if (all.length >= MOST_IMAGES) throw new ServerError(`A library has at most ${MOST_IMAGES} images.`)
    await storage.writeBytes(fileKey(id, file), bytes, IMAGE_FORMATS[ending])
    await writeJson(record(id), [{ file, name: imageName(name), size: bytes.length }, ...all])
    return images(id)
  }

  // A widget still drawing it draws nothing there.
  async function removeImage(id: string, file: string): Promise<Image[]> {
    notForWebview(id, 'images')
    const all = await kept(id)
    if (!all.some((image) => image.file === file)) throw new ServerError(`No image ${file} here.`, 404)
    await storage.remove(fileKey(id, file))
    await writeJson(
      record(id),
      all.filter((image) => image.file !== file),
    )
    return images(id)
  }

  const imageFile = async (id: string, file: string) => (IMAGE_FILE.test(file) ? storage.readBytes(fileKey(id, file)) : undefined)

  return { images, addImage, removeImage, imageFile }
}
