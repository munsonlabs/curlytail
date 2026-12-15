// S3 for one account, each request signed with its keys (aws4fetch).
import { readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { AwsClient } from 'aws4fetch'
import { filesUnder } from '../../script.ts'

const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain',
  '.map': 'application/json',
}

const XML_ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }

const encodeKey = (key: string) => key.split('/').map(encodeURIComponent).join('/')

const fromXml = (text: string) => text.replace(/&(amp|lt|gt|quot|apos);/g, (_, name: string) => XML_ENTITIES[name])

export function s3Client({ region, ...credentials }: { accessKeyId: string; secretAccessKey: string; sessionToken?: string; region: string }) {
  const aws = new AwsClient({ ...credentials, region, service: 's3' })
  const bucketAddress = (bucket: string) => `https://${bucket}.s3.${region}.amazonaws.com`
  return { send: (url: string, init?: RequestInit) => aws.fetch(url, init), bucketAddress, region }
}

export type S3 = ReturnType<typeof s3Client>

export async function bucketAnswers(s3: S3, bucket: string): Promise<boolean> {
  const answer = await s3.send(`${s3.bucketAddress(bucket)}/`, { method: 'HEAD' })
  return answer.ok
}

/** Answers how many. */
export async function uploadFolder(s3: S3, bucket: string, prefix: string, folder: string): Promise<number> {
  const files = filesUnder(folder)
  for (const file of files) {
    const key = `${prefix}${file}`
    const answer = await s3.send(`${s3.bucketAddress(bucket)}/${encodeKey(key)}`, {
      method: 'PUT',
      body: readFileSync(join(folder, file)),
      headers: { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' },
    })
    if (!answer.ok) throw new Error(`S3 answered ${answer.status} uploading ${key} to ${bucket}`)
  }
  return files.length
}

/** A page of a thousand at a time. */
export async function keysUnder(s3: S3, bucket: string, prefix: string): Promise<string[]> {
  const keys: string[] = []
  for (let token = ''; ;) {
    const query = new URLSearchParams({ 'list-type': '2', prefix, ...(token && { 'continuation-token': token }) })
    const answer = await s3.send(`${s3.bucketAddress(bucket)}/?${query}`)
    if (!answer.ok) throw new Error(`S3 answered ${answer.status} listing ${bucket}/${prefix}`)
    const xml = await answer.text()
    keys.push(...[...xml.matchAll(/<Key>(.*?)<\/Key>/g)].map((match) => fromXml(match[1])))
    token = /<IsTruncated>true<\/IsTruncated>/.test(xml) ? fromXml(/<NextContinuationToken>(.*?)<\/NextContinuationToken>/.exec(xml)?.[1] ?? '') : ''
    if (!token) return keys
  }
}

/** Answers how many. */
export async function deleteUnder(s3: S3, bucket: string, prefix: string): Promise<number> {
  const keys = await keysUnder(s3, bucket, prefix)
  for (const key of keys) {
    const answer = await s3.send(`${s3.bucketAddress(bucket)}/${encodeKey(key)}`, { method: 'DELETE' })
    if (!answer.ok && answer.status !== 404) throw new Error(`S3 answered ${answer.status} deleting ${key} from ${bucket}`)
  }
  return keys.length
}
