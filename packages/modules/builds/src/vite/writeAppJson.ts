import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import { APP_JSON_FORMAT } from '../appJson'

export interface AppJsonFields {
  id: string
  name: string
  preview?: string
  studio?: string
  label?: string
  webviews?: Record<string, string>
  webviewPreviews?: Record<string, string>
}

export interface WrittenAppJson extends AppJsonFields {
  format: number
  version: string
  base?: string
  files: string[]
}

async function filesUnder(folder: string): Promise<string[]> {
  const entries = await readdir(folder, { recursive: true, withFileTypes: true })
  return entries.filter((entry) => entry.isFile()).map((entry) => relative(folder, join(entry.parentPath, entry.name)).split(sep).join('/'))
}

// Every file in the folder, and a hash of them as its version: the same files are the same version.
export async function readBuild(folder: string): Promise<{ files: string[]; version: string }> {
  const files = (await filesUnder(folder)).filter((path) => path !== 'app.json').sort()
  const hash = createHash('sha256')
  for (const path of files) hash.update(path).update(await readFile(join(folder, path)))
  return { files, version: hash.digest('hex').slice(0, 12) }
}

export async function writeAppJson(folder: string, fields: AppJsonFields, build?: { files: string[]; version: string; base?: string }) {
  const { files, version, base }: { files: string[]; version: string; base?: string } = build ?? (await readBuild(folder))
  const { id, name, label, studio, preview, webviews, webviewPreviews } = fields
  const appJson: WrittenAppJson = {
    format: APP_JSON_FORMAT,
    id,
    name,
    version,
    ...(label && { label }),
    ...(base && { base }),
    ...(studio && { studio }),
    files,
    ...(webviews && Object.keys(webviews).length > 0 && { webviews }),
    ...(webviewPreviews && Object.keys(webviewPreviews).length > 0 && { webviewPreviews }),
    ...(preview && { preview }),
  }
  await writeFile(join(folder, 'app.json'), `${JSON.stringify(appJson, null, 2)}\n`)
  return appJson
}
