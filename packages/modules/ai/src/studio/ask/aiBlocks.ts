import { zipExtension } from '@curlytail/core/extensions'
import { AI_BLOCKS, aiBlocksFiles, blockName } from '../../requests/newBlock'

export interface ListedExtension {
  name: string
  url: string
  dev?: string
}

async function textAt(url: string) {
  const answer = await fetch(url)
  if (!answer.ok) throw new Error(`${url} answered ${answer.status}`)
  return answer.text()
}

const isAiBlocks = (extension: ListedExtension) => extension.name === AI_BLOCKS && extension.dev === undefined

// The blocks a library's AI blocks extension holds now, read back from where it's kept.
async function keptAiBlocks(extension: ListedExtension | undefined) {
  if (!extension) return []
  const list = JSON.parse(await textAt(new URL('blocks.json', extension.url).href)) as { name: string; file: string }[]
  return Promise.all(list.map(async (each) => ({ name: each.name, code: await textAt(new URL(each.file, extension.url).href) })))
}

// A block the AI made, kept with the library's others in its AI blocks extension, in place of one called the same: the
// extension made again, zipped here, and added as any is.
export async function keepAiBlock({
  extensions,
  add,
  made,
}: {
  extensions: readonly ListedExtension[]
  add: (sent: { name: string; zip: Uint8Array }) => Promise<unknown>
  made: { name: string; code: string }
}) {
  const others = (await keptAiBlocks(extensions.find(isAiBlocks))).filter((each) => each.name !== blockName(made.name))
  return add({ name: `${AI_BLOCKS}.zip`, zip: zipExtension(aiBlocksFiles([...others, made])) })
}
