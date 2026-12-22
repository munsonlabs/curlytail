import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import type { BackupFiles } from './libraryFiles'
import { Mistyped } from './mistyped'

const MANIFEST = 'manifest.json'

const hashOf = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex')

// Each file's path in the folder, and the sha-256 of its bytes.
const manifestOf = (files: BackupFiles): Record<string, string> =>
  Object.fromEntries(Object.entries(files).map(([path, bytes]) => [path, hashOf(bytes)]))

// A path a manifest names stays inside the backup's folder: never absolute, never up out of it.
const staysInside = (path: string) =>
  !path.startsWith('/') && !path.includes('\\') && path.split('/').every((part) => part && part !== '..' && part !== '.')

const at = (folder: string, path: string) => join(folder, ...path.split('/'))

const isEmptyFolder = async (folder: string) => (await readdir(folder).catch(() => [])).length === 0

// Into a new or empty folder only, so a backup is never mixed with what was there.
export async function writeBackupFolder(folder: string, files: BackupFiles): Promise<void> {
  if (!(await isEmptyFolder(folder))) throw new Mistyped(`${folder} has files in it already: back up into a new or empty folder.`)
  await mkdir(folder, { recursive: true })
  for (const [path, bytes] of Object.entries(files)) {
    await mkdir(dirname(at(folder, path)), { recursive: true })
    await writeFile(at(folder, path), bytes)
  }
  await writeFile(join(folder, MANIFEST), `${JSON.stringify(manifestOf(files), null, 2)}\n`)
}

async function manifestIn(folder: string): Promise<{ manifest?: Record<string, string>; problem?: string }> {
  const text = await readFile(join(folder, MANIFEST), 'utf8').catch(() => undefined)
  if (text === undefined) return { problem: `${folder} has no ${MANIFEST}, so it isn't a backup.` }
  try {
    const manifest: unknown = JSON.parse(text)
    const isManifest =
      typeof manifest === 'object' &&
      manifest !== null &&
      !Array.isArray(manifest) &&
      Object.values(manifest).every((hash) => typeof hash === 'string')
    return isManifest ? { manifest: manifest as Record<string, string> } : { problem: `${MANIFEST} isn't a list of files and their hashes.` }
  } catch {
    return { problem: `${MANIFEST} isn't JSON.` }
  }
}

// Only the files the manifest names are read, each checked against its hash, so one added to the folder is never used.
export async function readBackupFolder(folder: string): Promise<{ files: BackupFiles; problems: string[] }> {
  const { manifest, problem } = await manifestIn(folder)
  if (!manifest) return { files: {}, problems: [problem!] }
  const files: BackupFiles = {}
  const problems: string[] = []
  for (const [path, hash] of Object.entries(manifest)) {
    if (!staysInside(path)) {
      problems.push(`${MANIFEST} names ${path}, which is outside the backup.`)
      continue
    }
    const bytes = await readFile(at(folder, path)).catch(() => undefined)
    if (!bytes) problems.push(`${path} is missing.`)
    else if (hashOf(bytes) !== hash) problems.push(`${path} has changed since it was backed up: its hash isn't the manifest's.`)
    else files[path] = new Uint8Array(bytes)
  }
  return { files, problems }
}
