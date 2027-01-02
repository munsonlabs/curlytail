// The studio's API on Node, its data in an S3 bucket: `node --env-file=api.env api/server.ts`, or the Docker image.
import { inFolder, oidcFromEnv, s3Storage } from '@curlytail/studio/server'
import { serveApi } from '@curlytail/studio/server/node'
import { modules } from '../modules.ts'

const env = process.env

function required(name: string): string {
  const value = env[name]?.trim()
  if (!value) throw new Error(`[curlytail] Set ${name}: see api.env.example.`)
  return value
}

const bucket = s3Storage({
  endpoint: required('S3_ENDPOINT'),
  bucket: required('S3_BUCKET'),
  accessKeyId: required('S3_ACCESS_KEY_ID'),
  secretAccessKey: required('S3_SECRET_ACCESS_KEY'),
  region: env.S3_REGION,
})

const api = await serveApi({
  // Every address, so the container's port reaches it.
  host: '0.0.0.0',
  port: Number(env.PORT ?? 8787),
  // A branch's preview keeps its data in a folder of its own; what's live, in none.
  storage: inFolder(bucket, env.STUDIO_FOLDER),
  auth: oidcFromEnv(),
  origins: (settings) => settings.STUDIO_ORIGINS,
  modules,
})

console.log(`The API is at ${api.url}${env.STUDIO_FOLDER ? `, keeping its data in ${env.STUDIO_FOLDER}/` : ''}`)
