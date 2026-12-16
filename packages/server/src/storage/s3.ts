import { AwsClient } from 'aws4fetch'
import type { Storage } from '../types/index'
import { checkedKey, keysUnder } from './keys'

export interface S3Options {
  endpoint: string
  bucket: string
  accessKeyId: string
  secretAccessKey: string
  region?: string
}

const XML_ENTITIES: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'" }

const unescapeXml = (text: string) => text.replace(/&(?:amp|lt|gt|quot|apos);/g, (entity) => XML_ENTITIES[entity])

const valuesOf = (xml: string, tag: string) => [...xml.matchAll(new RegExp(`<${tag}>([^<]*)</${tag}>`, 'g'))].map((found) => unescapeXml(found[1]))

export function s3Storage({ endpoint, bucket, accessKeyId, secretAccessKey, region = 'auto' }: S3Options): Storage {
  const client = new AwsClient({ accessKeyId, secretAccessKey, region, service: 's3' })
  const bucketUrl = `${endpoint.replace(/\/$/, '')}/${bucket}`
  const objectUrl = (key: string) => `${bucketUrl}/${checkedKey(key).split('/').map(encodeURIComponent).join('/')}`

  async function ask(doing: string, url: string, init?: RequestInit): Promise<Response | undefined> {
    const response = await client.fetch(url, init)
    if (response.status === 404) return undefined
    if (!response.ok) throw new Error(`S3 answered ${response.status} ${doing}.`)
    return response
  }

  const put = async (key: string, body: string | Uint8Array, type: string) =>
    void (await ask(`writing ${key}`, objectUrl(key), { method: 'PUT', body: body as BodyInit, headers: { 'content-type': type } }))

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
    async remove(key) {
      for (const each of [key, ...(await list(key))]) await ask(`removing ${each}`, objectUrl(each), { method: 'DELETE' })
    },
  }
}
