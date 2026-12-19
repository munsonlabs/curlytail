// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { inFolder } from '@curlytail/server'
import { type R2Bucket, r2Storage } from '@curlytail/server/cloudflare'
import { pruneApi } from '../../../buildtools/deploy/cloudflare/apiApp.ts'
import { deletePreviewFolder } from '../../../buildtools/deploy/cloudflare/r2.ts'
import { pruneStudio } from '../../../buildtools/deploy/cloudflare/studio.ts'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

const PROJECT = '/accounts/account/pages/projects/curlytail/deployments'
const WORKERS = '/accounts/account/workers/scripts/'
const R2 = /^\/accounts\/account\/r2\/buckets\/([^/]+)\/objects(?:\/(.+))?$/

interface Preview {
  id: string
  branch: string
}

// Cloudflare's API in memory: the studio's Pages previews, the Workers, and the buckets' objects.
function cloudflare({ previews = [] as Preview[], workers = [] as string[], buckets = {} as Record<string, string[]> } = {}) {
  const deployments = previews.map(({ id, branch }) => ({
    id,
    url: `https://${id}.curlytail.pages.dev`,
    deployment_trigger: { metadata: { branch } },
  }))
  const scripts = new Set(workers)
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
    if (path.startsWith(WORKERS) && method === 'DELETE')
      return scripts.delete(path.slice(WORKERS.length))
        ? answer(null)
        : Response.json({ success: false, errors: [{ code: 10007, message: 'This Worker does not exist on your account.' }] })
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
  return { deployments, scripts, kept }
}

// What a branch's API publishes, kept to its folder (`STUDIO_FOLDER`) as the Worker keeps it.
async function publishedIn(folder: string, names: string[]) {
  const keys: string[] = []
  const bucket = { put: async (key: string) => keys.push(key) } as unknown as R2Bucket
  const storage = inFolder(r2Storage(bucket), folder)
  for (const name of names) await storage.write(`published/${name}`, '{}')
  return keys
}

async function saidBy(prune: () => Promise<void>) {
  vi.stubEnv('CLOUDFLARE_API_TOKEN', 'token')
  vi.stubEnv('CLOUDFLARE_ACCOUNT_ID', 'account')
  const said: string[] = []
  vi.spyOn(console, 'log').mockImplementation((line: string) => void said.push(line))
  await prune()
  return said.join('\n')
}

describe('pruning a branch’s preview API', () => {
  it('deletes everything it published, from its folder of the previews bucket, then its Worker, saying how many', async () => {
    const published = await publishedIn('feat-dark-mode', ['index.json', 'a.json', 'b.json'])
    const other = await publishedIn('other', ['index.json'])
    const api = cloudflare({
      workers: ['curlytail-api', 'curlytail-api-feat-dark-mode', 'curlytail-api-other'],
      buckets: { 'curlytail-studio-previews': [...published, ...other], 'curlytail-studio': [...published, 'published/index.json'] },
    })
    const said = await saidBy(() => pruneApi({ branch: 'feat/Dark.Mode' }))
    expect(said).toContain('Deleted 3 published file(s) and the Worker of feat/Dark.Mode.')
    expect([...api.kept['curlytail-studio-previews']]).toEqual(other)
    expect(api.kept['curlytail-studio'].size).toBe(4)
    expect([...api.scripts]).toEqual(['curlytail-api', 'curlytail-api-other'])
  })

  it('prunes a branch that never deployed one without failing', async () => {
    cloudflare({ buckets: { 'curlytail-studio-previews': ['studios/other/published/index.json'] } })
    expect(await saidBy(() => pruneApi({ branch: 'feat/x' }))).toContain('Deleted 0 published file(s) and no Worker (there was none) of feat/x.')
  })

  it('refuses a folder that’s empty or main, in a sentence, deleting nothing', async () => {
    const asked: string[] = []
    const call = async (method: string) => void asked.push(method)
    await expect(deletePreviewFolder(call, '')).rejects.toThrow('The preview names no folder, so nothing in the bucket is deleted.')
    await expect(deletePreviewFolder(call, 'main')).rejects.toThrow('A folder named main is never pruned: that name is the live studio’s.')
    expect(asked).toEqual([])
  })
})

describe('pruning a branch’s preview studio', () => {
  it('deletes its previews on Pages, saying how many, and nothing of another branch’s', async () => {
    const api = cloudflare({
      previews: [
        { id: 'new', branch: 'feat/x' },
        { id: 'old', branch: 'feat/x' },
        { id: 'theirs', branch: 'other' },
      ],
    })
    expect(await saidBy(() => pruneStudio({ branch: 'feat/x' }))).toContain('Deleted 2 preview(s) of feat/x.')
    expect(api.deployments.map((each) => each.id)).toEqual(['theirs'])
  })
})
