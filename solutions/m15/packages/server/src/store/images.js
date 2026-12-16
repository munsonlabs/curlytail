import { IMAGE_FORMATS, PATHS, fill } from '@curlytail/sdk/api'
import { libraryFile, publishedFile } from './places.js'
import { acceptUpload, startsWith } from './uploads.js'

// Logos and artwork, not a photo library.
const MOST_IMAGE_BYTES = 5 * 1024 * 1024

const IMAGE_FILE = /^[a-z0-9][a-z0-9-]{0,60}\.[a-z0-9]{7}\.(?:png|jpe?g|gif|webp|svg)$/

const ascii = (text) => Array.from(new TextEncoder().encode(text))
const JPEG = [[0xff, 0xd8, 0xff]]

// How each kind's bytes start, whatever its name says.
const STARTS_AS = {
  png: (bytes) => startsWith(bytes, [[0x89, 0x50, 0x4e, 0x47]]),
  jpg: (bytes) => startsWith(bytes, JPEG),
  jpeg: (bytes) => startsWith(bytes, JPEG),
  gif: (bytes) => startsWith(bytes, [ascii('GIF8')]),
  webp: (bytes) => startsWith(bytes, [ascii('RIFF')]) && startsWith(bytes, [ascii('WEBP')], 8),
  svg: (bytes) => /<svg[\s>]/i.test(new TextDecoder().decode(bytes.subarray(0, 2048))),
}

const IMAGE_UPLOAD = {
  what: 'image',
  expected: 'An image is a .png, .jpg, .gif, .webp or .svg file.',
  formats: IMAGE_FORMATS,
  maxBytes: MOST_IMAGE_BYTES,
  isKind: (bytes, ending) => STARTS_AS[ending](bytes),
}

/** A library's images, newest first, each published as it's saved, at an address that never changes. */
export function imageStore({ storage, readJson, writeJson }) {
  const record = (id) => libraryFile(id, 'images.json')
  const fileKey = (id, file) => publishedFile(id, `images/${file}`)
  const kept = (id) => readJson(record(id), [])

  const images = async (id) => (await kept(id)).map((image) => ({ ...image, url: fill(PATHS.publishedImage, { library: id, file: image.file }) }))

  async function addImage(id, sent) {
    const { name, file, bytes, ending } = acceptUpload(sent, IMAGE_UPLOAD)
    const all = await kept(id)
    if (all.some((image) => image.file === file)) return images(id)
    await storage.writeBytes(fileKey(id, file), bytes, IMAGE_FORMATS[ending])
    await writeJson(record(id), [{ file, name, size: bytes.length }, ...all])
    return images(id)
  }

  const imageFile = async (id, file) => (IMAGE_FILE.test(file) ? storage.readBytes(fileKey(id, file)) : undefined)

  return { images, addImage, imageFile }
}
