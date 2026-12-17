import { AwsClient } from 'aws4fetch'
import type { Storage } from '../types/index'
import { checkedKey, keysUnder } from './keys'
import { leaseLock } from './lease'

export interface S3Options {
  endpoint: string
  bucket: string
  accessKeyId: string
  secretAccessKey: string
  region?: string
}

// Longer than an address's, as a file written can be megabytes; a bucket that never answers still fails the request.
const S3_TIMEOUT_MS = 30_000

const XML_ENTITIES: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'" }

const unescapeXml = (text: string) => text.replace(/&(?:amp|lt|gt|quot|apos);/g, (entity) => XML_ENTITIES[entity])

const valuesOf = (xml: string, tag: string) => [...xml.matchAll(new RegExp(`<${tag}>([^<]*)</${tag}>`, 'g'))].map((found) => unescapeXml(found[1]))

export function s3Storage({ endpoint, bucket, accessKeyId, secretAccessKey, region = 'auto' }: S3Options): Storage {
  const client = new AwsClient({ accessKeyId, secretAccessKey, region, service: 's3' })
  const bucketUrl = `${endpoint.replace(/\/$/, '')}/${bucket}`
  const objectUrl = (key: string) => `${bucketUrl}/${checkedKey(key).split('/').map(encodeURIComponent).join('/')}`

  async function ask(doing: string, url: string, init?: RequestInit): Promise<Response | undefined> {
    const response = await client.fetch(url, { ...init, signal: AbortSignal.timeout(S3_TIMEOUT_MS) })
    if (response.status === 404) return undefined
    if (!response.ok) throw new Error(`S3 answered ${response.status} ${doing}.`)
    return response
  }

  const put = async (key: string, body: string | Uint8Array, type: string) => {
    await ask(`writing ${key}`, objectUrl(key), { method: 'PUT', body: body as BodyInit, headers: { 'content-type': type } })
  }

  // A conditional write S3 refuses: the object is there already (412), or another's write to it is under way (409).
  const REFUSED = [409, 412]

  async function putIf(key: string, text: string, condition: Record<string, string>): Promise<string | undefined> {
    const url = objectUrl(key)
    const headers = { 'content-type': 'application/json', ...condition }
    const response = await client.fetch(url, { method: 'PUT', body: text, headers, signal: AbortSignal.timeout(S3_TIMEOUT_MS) })
    if (REFUSED.includes(response.status)) return undefined
    if (!response.ok) throw new Error(`S3 answered ${response.status} writing ${key}.`)
    return response.headers.get('etag') ?? undefined
  }

  // Its lease is kept in an object S3 writes only on a condition (If-None-Match, If-Match).
  const lease = leaseLock({
    async read(key) {
      const response = await ask(`reading ${key}`, objectUrl(key))
      return response && { text: await response.text(), etag: response.headers.get('etag') ?? '' }
    },
    async create(key, text) {
      await putIf(key, text, { 'if-none-match': '*' })
    },
    replace: (key, text, etag) => putIf(key, text, { 'if-match': etag }),
  })

  async function list(folder: string): Promise<string[]> {
    const keys: string[] = []
    let continuation: string | undefined
    do {
      const query = new URLSearchParams({ 'list-type': '2', prefix: keysUnder(folder) })
      if (continuation) query.set('continuation-token', continuation)
      const xml = (await (await ask(`listing ${folder}`, `${bucketUrl}?${query}`))?.text()) ?? ''
      keys.push(...valuesOf(xml, 'Key'))
      continuation = valuesOf(xml, 'NextContinuationToken')[0]
    } while (continuation)
    return keys
  }

  return {
    read: async (key) => (await ask(`reading ${key}`, objectUrl(key)))?.text(),
    async readBytes(key) {
      const response = await ask(`reading ${key}`, objectUrl(key))
      return response && new Uint8Array(await response.arrayBuffer())
    },
    write: (key, text) => put(key, text, 'application/json'),
    writeBytes: (key, bytes, type = 'application/octet-stream') => put(key, bytes, type),
    list,
    lock: (key) => lease(checkedKey(key)),
    async remove(key) {
      for (const each of [key, ...(await list(key))]) await ask(`removing ${each}`, objectUrl(each), { method: 'DELETE' })
    },
  }
}
