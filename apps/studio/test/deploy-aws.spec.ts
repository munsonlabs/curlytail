// @vitest-environment node
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import aws from '../../../buildtools/deploy/aws/index.ts'
import { deleteUnder, keysUnder, s3Client, uploadFolder } from '../../../buildtools/deploy/aws/s3.ts'
import { prefixFor } from '../../../buildtools/deploy/aws/sites.ts'
import cloudflare from '../../../buildtools/deploy/cloudflare/index.ts'

afterEach(() => vi.unstubAllGlobals())

const byName = (a, b) => a.localeCompare(b)

const s3 = () => s3Client({ accessKeyId: 'id', secretAccessKey: 'secret', region: 'eu-west-2' })
const BUCKET = 'https://site.s3.eu-west-2.amazonaws.com'

/** A bucket in memory behind `fetch`, listing two keys to a page as S3 lists a thousand. */
function fakeBucket(keys: string[] = []) {
  const files = new Map(keys.map((key) => [key, '']))
  const types = new Map()
  vi.stubGlobal('fetch', async (request) => {
    const url = new URL(request.url)
    const key = decodeURIComponent(url.pathname.slice(1))
    if (request.method === 'PUT') {
      files.set(key, await request.text())
      types.set(key, request.headers.get('content-type'))
      return new Response(null, { status: 200 })
    }
    if (request.method === 'DELETE') return files.delete(key) && new Response(null, { status: 204 })
    const listed = [...files.keys()].filter((each) => each.startsWith(url.searchParams.get('prefix') ?? '')).toSorted(byName)
    const start = Number(url.searchParams.get('continuation-token') || 0)
    const page = listed.slice(start, start + 2)
    const more = start + 2 < listed.length
    const xml = `<ListBucketResult>${page.map((each) => `<Contents><Key>${each.replace(/&/g, '&amp;')}</Key></Contents>`).join('')}<IsTruncated>${more}</IsTruncated>${more ? `<NextContinuationToken>${start + 2}</NextContinuationToken>` : ''}</ListBucketResult>`
    return new Response(xml)
  })
  return { files, types }
}

describe('the AWS provider', () => {
  it('gives the command what Cloudflare does', () => {
    expect(Object.keys(aws).toSorted(byName)).toEqual(Object.keys(cloudflare).toSorted(byName))
  })

  it('puts main at the bucket’s top level, and a branch’s preview in a folder of its own', () => {
    expect(prefixFor('main')).toBe('')
    expect(prefixFor('feat/Dark mode')).toBe('previews/feat-dark-mode/')
  })

  it('uploads every file of a build, each signed and with its type', async () => {
    const bucket = fakeBucket()
    const dist = mkdtempSync(join(tmpdir(), 'site-'))
    mkdirSync(join(dist, 'assets'))
    writeFileSync(join(dist, 'index.html'), '<p>site</p>')
    writeFileSync(join(dist, 'assets', 'app.js'), 'run()')
    expect(await uploadFolder(s3(), 'site', 'previews/feat-x/', dist)).toBe(2)
    expect([...bucket.files.keys()].toSorted(byName)).toEqual(['previews/feat-x/assets/app.js', 'previews/feat-x/index.html'])
    expect(bucket.types.get('previews/feat-x/index.html')).toBe('text/html')
  })

  it('finds every key under a branch’s folder, past the first page, and deletes only those', async () => {
    const bucket = fakeBucket([
      'index.html',
      'previews/feat-x/a.js',
      'previews/feat-x/b&c.js',
      'previews/feat-x/index.html',
      'previews/other/index.html',
    ])
    expect(await keysUnder(s3(), 'site', 'previews/feat-x/')).toEqual([
      'previews/feat-x/a.js',
      'previews/feat-x/b&c.js',
      'previews/feat-x/index.html',
    ])
    expect(await deleteUnder(s3(), 'site', 'previews/feat-x/')).toBe(3)
    expect([...bucket.files.keys()].toSorted(byName)).toEqual(['index.html', 'previews/other/index.html'])
  })

  it('signs what it sends S3, for the bucket’s own address', async () => {
    const sent: Request[] = []
    vi.stubGlobal('fetch', async (request) => sent.push(request) && new Response('<ListBucketResult></ListBucketResult>'))
    await keysUnder(s3(), 'site', 'previews/')
    expect(sent[0].url.startsWith(`${BUCKET}/?`)).toBe(true)
    expect(sent[0].headers.get('authorization')).toMatch(/^AWS4-HMAC-SHA256 Credential=id\/\d{8}\/eu-west-2\/s3\/aws4_request/)
  })
})
