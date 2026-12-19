import { createClient } from '../client/client'
import { serverHeaders } from '../login/serverHeaders'
import { ServerError } from '../server/serverError'
import { type Imported, importLibraries } from './import'
import { Mistyped } from './mistyped'

type Environment = Record<string, string | undefined>

function addressOf(given: string | undefined, which: string): string {
  if (!given) throw new Mistyped('Name the studio to copy from, then the one to copy to: curlytail import <from> <to>.')
  if (!URL.canParse(given) || !/^https?:$/.test(new URL(given).protocol))
    throw new Mistyped(`The studio to copy ${which} is an http or https address: ${given} isn't one.`)
  return given.replace(/\/+$/, '')
}

const SIGN_IN = ['TOKEN', 'OIDC_ISSUER', 'CLIENT_ID', 'CLIENT_SECRET', 'OIDC_AUDIENCE', 'OIDC_AUDIENCE_PARAMETER', 'OIDC_SCOPE']

// Each studio's login from its own variables only, so neither is ever sent the other's.
function loginFor(side: 'FROM' | 'TO', env: Environment): () => Promise<Record<string, string>> {
  const of = (name: string) => env[`CURLYTAIL_${side}_${name}`]
  const [token, password, id, secret] = [of('TOKEN'), of('PASSWORD'), of('ACCESS_CLIENT_ID'), of('ACCESS_CLIENT_SECRET')]
  if (token && password) throw new Mistyped(`Set CURLYTAIL_${side}_TOKEN or CURLYTAIL_${side}_PASSWORD, not both: a studio is locked with one.`)
  const own = Object.fromEntries(SIGN_IN.map((name) => [`CURLYTAIL_${name}`, of(name)]))
  return () => serverHeaders({ ...own, CURLYTAIL_PASSWORD: password, CF_ACCESS_CLIENT_ID: id, CF_ACCESS_CLIENT_SECRET: secret })
}

const libraries = (count: number) => `${count} librar${count === 1 ? 'y' : 'ies'}`

function inWords({ copied, skipped }: Imported): string {
  const left = skipped.length ? `, and left ${libraries(skipped.length)} the new studio had` : ''
  return `Copied ${libraries(copied.length)}${left}. Releases, where each library's app is installed and what other modules keep aren't copied: in the new studio, name each library's app, then publish it again.`
}

// `curlytail import <from> <to>`: every library of one studio copied to the other, saying what it did.
export async function importStudio([fromGiven, toGiven]: string[], { out, env }: { out: (line: string) => void; env: Environment }) {
  const [from, to] = [addressOf(fromGiven, 'from'), addressOf(toGiven, 'to')]
  const client = (base: string, side: 'FROM' | 'TO') => createClient({ base, headers: loginFor(side, env) })
  try {
    out(inWords(await importLibraries(client(from, 'FROM'), client(to, 'TO'), { log: out })))
    return 0
  } catch (error) {
    if (error instanceof ServerError) throw new Mistyped(`Stopped: ${error.message}`)
    throw error
  }
}
