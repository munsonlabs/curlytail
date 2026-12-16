import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import { APP_JSON_FORMAT } from '../appJson'

export interface AppJsonFields {
  id: string
  name: string
  preview?: string
}

export interface WrittenAppJson extends AppJsonFields {
  format: number
  version: string
  files: string[]
}

async function filesUnder(folder: string): Promise<string[]> {
  const entries = await readdir(folder, { recursive: true, withFileTypes: true })
  return entries.filter((entry) => entry.isFile()).map((entry) => relative(folder, join(entry.parentPath, entry.name)).split(sep).join('/'))
}

async function versionOf(folder: string, files: string[]): Promise<string> {
  const hash = createHash('sha256')
  for (const path of files) hash.update(path).update(await readFile(join(folder, path)))
  return hash.digest('hex').slice(0, 12)
}

export async function writeAppJson(folder: string, { id, name, preview }: AppJsonFields): Promise<WrittenAppJson> {
  const files = (await filesUnder(folder)).filter((path) => path !== 'app.json').sort()
  const appJson = { format: APP_JSON_FORMAT, id, name, version: await versionOf(folder, files), files, ...(preview && { preview }) }
  await writeFile(join(folder, 'app.json'), `${JSON.stringify(appJson, null, 2)}\n`)
  return appJson
}
