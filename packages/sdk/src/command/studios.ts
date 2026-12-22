import { resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { isPlainHttpToPublicHost } from '../addresses/hosts'
import { createClient } from '../client/client'
import { serverHeaders, signInMistake } from '../login/serverHeaders'
import { ServerError } from '../server/serverError'
import { readBackupFolder, refuseUsedFolder, writeBackupFolder } from './backupFolder'
import { backUpLibraries, restoreLibraries } from './backups'
import { type Imported, importLibraries } from './import'
import { librariesIn } from './libraryFiles'
import { Mistyped } from './mistyped'

type Environment = Record<string, string | undefined>

interface Talking {
  out: (line: string) => void
  env: Environment
  cwd: string
}

function addressOf(given: string | undefined, usage: string): string {
  if (!given) throw new Mistyped(usage)
  if (!URL.canParse(given) || !/^https?:$/.test(new URL(given).protocol))
    throw new Mistyped(`A studio is an http or https address: ${given} isn't one.`)
  if (isPlainHttpToPublicHost(given))
    throw new Mistyped(`${given} is plain http: a studio's token goes only over https, or to this machine or its network.`)
  return given.replace(/\/+$/, '')
}

const SIGN_IN = ['TOKEN', 'OIDC_ISSUER', 'CLIENT_ID', 'CLIENT_SECRET', 'OIDC_AUDIENCE', 'OIDC_AUDIENCE_PARAMETER', 'OIDC_SCOPE']

// A studio's login from its own variables only (`CURLYTAIL_FROM_TOKEN` for `FROM`), so neither of two is ever sent the
// other's; with no side, `CURLYTAIL_TOKEN` and the rest.
function clientOf(base: string, env: Environment, side?: 'FROM' | 'TO') {
  const prefix = side ? `CURLYTAIL_${side}_` : 'CURLYTAIL_'
  const own = Object.fromEntries(SIGN_IN.map((name) => [`CURLYTAIL_${name}`, env[`${prefix}${name}`]]))
  const mistake = signInMistake(own)
  if (mistake) throw new Mistyped(`Stopped: ${mistake.replaceAll('CURLYTAIL_', prefix)}`)
  return createClient({ base, headers: () => serverHeaders(own) })
}

// What a studio refused, said in a sentence.
async function stopsInWords<Answer>(work: () => Promise<Answer>): Promise<Answer> {
  try {
    return await work()
  } catch (error) {
    if (error instanceof ServerError) throw new Mistyped(`Stopped: ${error.message}`)
    throw error
  }
}

const libraries = (count: number) => `${count} librar${count === 1 ? 'y' : 'ies'}`

function inWords({ copied, skipped }: Imported): string {
  const left = skipped.length ? `, and left ${libraries(skipped.length)} the new studio had` : ''
  return `Copied ${libraries(copied.length)}${left}. Releases, where each library's app is installed and what other modules keep aren't copied: in the new studio, name each library's app, then publish it again.`
}

const IMPORT_USAGE = 'Name the studio to copy from, then the one to copy to: curlytail import <from> <to>.'

// `curlytail import <from> <to>`: every library of one studio copied to the other, saying what it did.
export async function importStudio([fromGiven, toGiven]: string[], { out, env }: Talking) {
  const [from, to] = [addressOf(fromGiven, IMPORT_USAGE), addressOf(toGiven, IMPORT_USAGE)]
  const imported = await stopsInWords(() => importLibraries(clientOf(from, env, 'FROM'), clientOf(to, env, 'TO'), { log: out }))
  out(inWords(imported))
  return 0
}

const BACKUP_USAGE = 'Name the studio, then the folder to back it up into: curlytail backup <studio> <folder>.'

// `curlytail backup <studio> <folder>`: every library as files, and a manifest of each file's hash.
export async function backupStudio([studioGiven, folder]: string[], { out, env, cwd }: Talking) {
  const studio = addressOf(studioGiven, BACKUP_USAGE)
  if (!folder) throw new Mistyped(BACKUP_USAGE)
  const into = resolve(cwd, folder)
  await refuseUsedFolder(into)
  const files = await stopsInWords(() => backUpLibraries(clientOf(studio, env), out))
  await writeBackupFolder(into, files)
  const count = Object.keys(files).filter((path) => path.endsWith('/library.json')).length
  out(`Backed up ${libraries(count)} into ${folder}, with manifest.json. Releases, and what other modules keep, aren't in it.`)
  return 0
}

const RESTORE_USAGE = 'Name the backup’s folder, then the studio to restore it to: curlytail restore <folder> <studio>.'

interface Restoring {
  folder: string
  client: ReturnType<typeof clientOf>
  overwrite: boolean
  out: (line: string) => void
}

// Every check comes before anything's written: each file as the manifest says, each file it names there, then no
// library the studio has already unless it's to be overwritten. Answers what stopped it, or how many were restored.
async function restoreFolder({ folder, client, overwrite, out }: Restoring): Promise<{ restored: number; problems: string[] }> {
  const read = await readBackupFolder(folder)
  if (read.problems.length) return { restored: 0, problems: read.problems }
  const { libraries: backedUp, problems } = librariesIn(read.files)
  if (problems.length) return { restored: 0, problems }
  const refused = await stopsInWords(() => restoreLibraries(client, backedUp, { overwrite, log: out }))
  return { restored: refused.length ? 0 : backedUp.length, problems: refused }
}

// `curlytail restore <folder> <studio> [--overwrite]`.
export async function restoreStudio(args: string[], { out, env, cwd }: Talking) {
  const { values, positionals } = parseArgs({ args, options: { overwrite: { type: 'boolean' } }, allowPositionals: true, strict: true })
  const [folder, studioGiven] = positionals
  if (!folder) throw new Mistyped(RESTORE_USAGE)
  const client = clientOf(addressOf(studioGiven, RESTORE_USAGE), env)
  const { restored, problems } = await restoreFolder({ folder: resolve(cwd, folder), client, overwrite: !!values.overwrite, out })
  for (const problem of problems) out(problem)
  out(problems.length ? `Restored nothing from ${folder}.` : `Restored ${libraries(restored)} from ${folder}.`)
  return problems.length ? 1 : 0
}
