// The previews bucket's objects, through Cloudflare's API with the deploy's own token (Workers R2 Storage: Edit).
import type { Call } from './api.ts'
import type { Deployment } from './pages.ts'
import { STUDIO } from './which.ts'

const objectsOf = (bucket: string) => `/r2/buckets/${bucket}/objects`
const objectPath = (bucket: string, key: string) => `${objectsOf(bucket)}/${key.split('/').map(encodeURIComponent).join('/')}`
const isMissingBucket = (error: Error) => /does not exist|10006/i.test(error.message)

export async function keysUnder(call: Call, bucket: string, prefix: string): Promise<string[]> {
  const objects: { key: string }[] = await call('GET', `${objectsOf(bucket)}?prefix=${encodeURIComponent(prefix)}&per_page=1000`).catch(
    (error: Error) => (isMissingBucket(error) ? [] : Promise.reject(error)),
  )
  return objects.map((object) => object.key).filter((key) => key.startsWith(prefix))
}

export const previewFolderOf = (alias: string): string => new URL(alias).hostname.split('.')[0]

export const previewFolders = (previews: Deployment[]): string[] => [
  ...new Set(previews.flatMap((preview) => preview.aliases ?? []).map(previewFolderOf)),
]

export const keptUnder = (folder: string): string => `studios/${folder}/`

function folderProblem(folder: string): string | undefined {
  if (!folder) return "The preview's alias names no folder, so nothing in the bucket is deleted."
  if (folder === 'main') return 'A folder named main is never pruned: that name is the live studio’s.'
  return undefined
}

// Always the previews' bucket, never one passed in, so no mistake can reach the live studio's.
export async function deletePreviewFolder(call: Call, folder: string): Promise<number> {
  const problem = folderProblem(folder)
  if (problem) throw new Error(problem)
  const bucket = STUDIO.previewBucket
  let deleted = 0
  for (let keys = await keysUnder(call, bucket, keptUnder(folder)); keys.length > 0; keys = await keysUnder(call, bucket, keptUnder(folder))) {
    for (const key of keys) await call('DELETE', objectPath(bucket, key))
    deleted += keys.length
  }
  return deleted
}
