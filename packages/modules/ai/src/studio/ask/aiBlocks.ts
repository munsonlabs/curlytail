import { zipExtension } from '@curlytail/core/extensions'
import { AI_BLOCKS, aiBlocksFiles, blockName } from '../../requests/newBlock'

export interface ListedExtension {
  name: string
  url: string
  dev?: string
}

type Read = (url: string) => Promise<string>

const textAt: Read = async (url) => {
  const answer = await fetch(url)
  if (!answer.ok) throw new Error(`${url} answered ${answer.status}`)
  return answer.text()
}

export const isAiBlocks = (extension: ListedExtension) => extension.name === AI_BLOCKS && extension.dev === undefined

// The blocks a library's AI blocks extension holds now, read back from where it's kept.
export async function keptAiBlocks(extension: ListedExtension | undefined, read: Read = textAt) {
  if (!extension) return []
  const list = JSON.parse(await read(new URL('blocks.json', extension.url).href)) as { name: string; file: string }[]
  return Promise.all(list.map(async (each) => ({ name: each.name, code: await read(new URL(each.file, extension.url).href) })))
}

// A block the AI made, kept with the library's others in its AI blocks extension, in place of one called the same: the
// extension made again, zipped here, and added as any is.
export async function keepAiBlock({
  extensions,
  add,
  made,
  read,
}: {
  extensions: readonly ListedExtension[]
  add: (sent: { name: string; zip: Uint8Array }) => Promise<unknown>
  made: { name: string; code: string }
  read?: Read
}) {
  const others = (await keptAiBlocks(extensions.find(isAiBlocks), read)).filter((each) => each.name !== blockName(made.name))
  return add({ name: `${AI_BLOCKS}.zip`, zip: zipExtension(aiBlocksFiles([...others, made])) })
}
