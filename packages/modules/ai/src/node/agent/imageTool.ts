import { IMAGE_FORMATS, MOST_IMAGE_BYTES, bytesAsBase64, fileEnding, keptFileName } from '@curlytail/sdk/api'
import type { AgentAnswer, AgentTool, OrProblem, PublicBytes } from '../../types/index'
import { refused } from './kitTools'
import type { ToolsStudio } from './studioTools'

// A picture or an icon from a design kept as a library's own image, as the studio's image upload keeps one.

const KINDS = Object.keys(IMAGE_FORMATS)
  .map((ending) => `.${ending}`)
  .join(', ')

// The name with its kind's ending, from its type where the name has none.
function nameWithEnding(name: string, type: unknown): string {
  if (IMAGE_FORMATS[fileEnding(name)]) return name
  const ending = Object.keys(IMAGE_FORMATS).find((each) => IMAGE_FORMATS[each] === type)
  return ending ? `${name}.${ending}` : name
}

function bytesOf(data: unknown): Uint8Array | undefined {
  if (typeof data !== 'string') return undefined
  try {
    return Uint8Array.from(atob(data), (char) => char.charCodeAt(0))
  } catch {
    return undefined
  }
}

// The bytes given, or an https address's, read only where it's public.
async function imageBytes(args: Record<string, unknown>, publicBytes: PublicBytes): Promise<OrProblem<{ bytes: Uint8Array }>> {
  if (args.url === undefined) {
    const bytes = bytesOf(args.data)
    return bytes ? { bytes } : { problem: "Give the image's bytes in base64, in data, or its https address, in url." }
  }
  if (typeof args.url !== 'string' || !URL.canParse(args.url) || new URL(args.url).protocol !== 'https:')
    return { problem: 'Give an https address, or the image’s bytes in data.' }
  try {
    return { bytes: (await publicBytes(args.url, undefined, MOST_IMAGE_BYTES)).bytes }
  } catch (error) {
    return { problem: `${args.url} couldn't be read: ${(error as Error).message}` }
  }
}

const lastPart = (url: unknown) => (typeof url === 'string' && URL.canParse(url) ? new URL(url).pathname.split('/').pop() : undefined)

async function addImage(args: Record<string, unknown>, studio: Pick<ToolsStudio, 'addImage'>, publicBytes: PublicBytes): Promise<AgentAnswer> {
  const library = String(args.library)
  const name = nameWithEnding(typeof args.name === 'string' && args.name ? args.name : (lastPart(args.url) ?? 'image'), args.type)
  if (!IMAGE_FORMATS[fileEnding(name)]) return refused(`Not kept: say what kind of image ${name} is, as its type or its name's ending: ${KINDS}.`)
  const read = await imageBytes(args, publicBytes)
  if (read.problem !== undefined) return refused(`Not kept: ${read.problem}`)
  if (read.bytes.length > MOST_IMAGE_BYTES) return refused(`Not kept: ${name} is over ${MOST_IMAGE_BYTES / 1024 / 1024} MB.`)
  const images = await studio.addImage(library, { name, data: bytesAsBase64(read.bytes) }).catch((error: Error) => error)
  if (images instanceof Error) return refused(`Not kept: ${images.message}`)
  const file = keptFileName(name, read.bytes, 'image')
  const kept = images.find((image) => image.file === file)!
  return `Kept ${name} in ${library}'s images. A widget draws it from ${kept.url}`
}

export function imageTool(studio: Pick<ToolsStudio, 'addImage'>, publicBytes: PublicBytes): AgentTool {
  return {
    name: 'add_image',
    description: `Keeps a picture or an icon in a library's images, as the studio's upload does, and answers the address a widget draws it from. Give its bytes in base64 or its public https address; ${KINDS}, at most ${MOST_IMAGE_BYTES / 1024 / 1024} MB.`,
    inputSchema: {
      type: 'object',
      properties: {
        library: { type: 'string', description: "The library's id." },
        data: { type: 'string', description: "The image's bytes, in base64." },
        url: { type: 'string', description: "Instead of data, the image's public https address, read from there." },
        name: { type: 'string', description: 'What it is called, as a file (logo.png); else the last part of its address.' },
        type: { type: 'string', description: "Its type (image/png), where its name doesn't end in its kind." },
      },
      required: ['library'],
    },
    run: (args) => addImage(args, studio, publicBytes),
  }
}
