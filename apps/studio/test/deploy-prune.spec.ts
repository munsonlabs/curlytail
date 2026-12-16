// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { inFolder } from '@curlytail/server'
import { type R2Bucket, previewFolder, r2Storage } from '@curlytail/server/cloudflare'
import { deletePreviewFolder } from '../../../buildtools/deploy/cloudflare/r2.ts'
import { pruneStudio } from '../../../buildtools/deploy/cloudflare/studio.ts'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

const PROJECT = '/accounts/account/pages/projects/curlytail/deployments'
const R2 = /^\/accounts\/account\/r2\/buckets\/([^/]+)\/objects(?:\/(.+))?$/

interface Preview {
  id: string
  branch: string
  alias?: string
}

function cloudflare({ previews = [] as Preview[], buckets = {} as Record<string, string[]> } = {}) {
  const deployments = previews.map(({ id, branch, alias }) => ({
    id,
    url: `https://${id}.curlytail.pages.dev`,
    aliases: alias ? [alias] : null,
    deployment_trigger: { metadata: { branch } },
  }))
  const kept = Object.fromEntries(Object.entries(buckets).map(([name, keys]) => [name, new Set(keys)]))
  const answer = (result: unknown) => Response.json({ success: true, result })
  vi.stubGlobal('fetch', async (address: string, { method = 'GET' } = {}) => {
    const url = new URL(address)
    const path = url.pathname.replace('/client/v4', '')
    if (path === PROJECT) return answer(url.searchParams.get('page') === '1' ? deployments : [])
    if (path.startsWith(`${PROJECT}/`) && method === 'DELETE') {
      deployments.splice(
        deployments.findIndex((each) => path.endsWith(`/${each.id}`)),
        1,
      )
      return answer(null)
    }
    const [, bucket, key] = R2.exec(path) ?? []
    if (!kept[bucket]) return Response.json({ success: false, errors: [{ code: 10006, message: 'The specified bucket does not exist.' }] })
    if (method === 'DELETE') return answer(kept[bucket].delete(decodeURIComponent(key)) && {})
    const prefix = url.searchParams.get('prefix') ?? ''
    return answer(
      [...kept[bucket]]
        .filter((each) => each.startsWith(prefix))
        .slice(0, 2)
        .map((each) => ({ key: each })),
    )
  })
  return { deployments, kept }
}

async function publishedAt(host: string, names: string[]) {
  const keys: string[] = []
  const bucket = { put: async (key: string) => keys.push(key) } as unknown as R2Bucket
  const storage = inFolder(r2Storage(bucket), previewFolder(new Request(`https://${host}/api/published/`), { STUDIO_PREVIEW: 'true' }))
  for (const name of names) await storage.write(`published/${name}`, '{}')
  return keys
}

async function pruning(branch: string) {
  vi.stubEnv('CLOUDFLARE_API_TOKEN', 'token')
  vi.stubEnv('CLOUDFLARE_ACCOUNT_ID', 'account')
  const said: string[] = []
  vi.spyOn(console, 'log').mockImplementation((line: string) => void said.push(line))
  await pruneStudio({ branch })
  return said.join('\n')
}

describe('pruning a preview studio', () => {
  it('deletes everything its previews published, from the folder their alias names, then the previews, saying how many', async () => {
    const published = await publishedAt('feat-dark-mode.curlytail.pages.dev', ['index.json', 'a.json', 'b.json'])
    const other = await publishedAt('other.curlytail.pages.dev', ['index.json'])
    const api = cloudflare({
      previews: [
        { id: 'new', branch: 'feat/Dark.Mode', alias: 'https://feat-dark-mode.curlytail.pages.dev' },
        { id: 'old', branch: 'feat/Dark.Mode' },
        { id: 'theirs', branch: 'other', alias: 'https://other.curlytail.pages.dev' },
      ],
      buckets: { 'curlytail-studio-previews': [...published, ...other], 'curlytail-studio': [...published, 'published/index.json'] },
    })
    const said = await pruning('feat/Dark.Mode')
    expect(said).toContain('Deleted 3 published file(s) and 2 preview(s) of feat/Dark.Mode.')
    expect([...api.kept['curlytail-studio-previews']]).toEqual(other)
    expect(api.kept['curlytail-studio'].size).toBe(4)
    expect(api.deployments.map((each) => each.id)).toEqual(['theirs'])
  })

  it('prunes a branch with no previews, or none that published, without failing', async () => {
    cloudflare({ buckets: { 'curlytail-studio-previews': ['studios/other/published/index.json'] } })
    expect(await pruning('feat/x')).toContain('Deleted 0 published file(s) and 0 preview(s) of feat/x.')
    cloudflare({ previews: [{ id: 'new', branch: 'feat/x', alias: 'https://feat-x.curlytail.pages.dev' }] })
    expect(await pruning('feat/x')).toContain('Deleted 0 published file(s) and 1 preview(s) of feat/x.')
  })

  it('refuses a folder that’s empty or main, in a sentence, deleting nothing', async () => {
    const asked: string[] = []
    const call = async (method: string) => void asked.push(method)
    await expect(deletePreviewFolder(call, '')).rejects.toThrow("The preview's alias names no folder, so nothing in the bucket is deleted.")
    await expect(deletePreviewFolder(call, 'main')).rejects.toThrow('A folder named main is never pruned: that name is the live studio’s.')
    expect(asked).toEqual([])
  })
})
