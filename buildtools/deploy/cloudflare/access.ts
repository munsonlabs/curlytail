import { stop } from '../../script.ts'
import type { Call } from './api.ts'

/** `<team>.cloudflareaccess.com`, which the server checks Access's tokens against. */
export async function zeroTrustTeam(call: Call): Promise<string> {
  try {
    const organization = await call('GET', '/access/organizations')
    console.log(`  team: ${organization.auth_domain}`)
    return organization.auth_domain
  } catch {
    return stop('No Zero Trust team yet: open Zero Trust in the dashboard once and choose the Free plan, then run this again.')
  }
}

/** The token's ID in Access, from its client ID. */
export async function serviceTokenId(call: Call, clientId: string): Promise<string> {
  const tokens: { id: string; name: string; client_id: string }[] = await call('GET', '/access/service_tokens')
  const found = tokens.find((token) => token.client_id === clientId)
  if (!found) stop('No Access service token has the client ID in CF_ACCESS_CLIENT_ID: make one in Zero Trust → Access → Service Auth.')
  console.log(`  service token: ${found.name}`)
  return found.id
}

async function upsertPolicy(call: Call, name: string, rule: object): Promise<string> {
  const policies: { id: string; name: string }[] = await call('GET', '/access/policies')
  const found = policies.find((policy) => policy.name === name)
  const body = { name, ...rule }
  const policy = found ? await call('PUT', `/access/policies/${found.id}`, body) : await call('POST', '/access/policies', body)
  return policy.id
}

async function upsertApp(call: Call, name: string, domain: string, policyIds: string[]): Promise<string> {
  const apps: { id: string; name: string; domain: string }[] = await call('GET', '/access/apps')
  const found = apps.find((app) => app.name === name)
  // One of this name locking another address is someone else's: taking it over would leave theirs open.
  if (found && found.domain !== domain)
    stop(`An Access application called "${name}" already locks ${found.domain}, not ${domain}: rename one in Zero Trust → Access → Applications.`)
  const policies = policyIds.map((id, index) => ({ id, precedence: index + 1 }))
  const body = { name, domain, type: 'self_hosted', session_duration: '24h', policies }
  const app = found ? await call('PUT', `/access/apps/${found.id}`, body) : await call('POST', '/access/apps', body)
  console.log(`  ${found ? 'updated' : 'made'}: ${domain}`)
  return app.aud
}

export interface Lock {
  host: string
  lockName: string
  emails: string[]
  serviceToken?: string
}

/**
 * Only `emails`, and the service token, get in; `/published/*` is let through, as the more specific path wins.
 * Answers the application's AUD tag, which the server checks Access's token against.
 */
export async function lockStudio(call: Call, { host, lockName, emails, serviceToken }: Lock): Promise<string> {
  const editors = await upsertPolicy(call, `${lockName}: its editors`, { decision: 'allow', include: emails.map((email) => ({ email: { email } })) })
  const scripts =
    serviceToken &&
    (await upsertPolicy(call, `${lockName}: its scripts`, { decision: 'non_identity', include: [{ service_token: { token_id: serviceToken } }] }))
  const bypass = await upsertPolicy(call, `${lockName}: published`, { decision: 'bypass', include: [{ everyone: {} }] })
  const audience = await upsertApp(
    call,
    lockName,
    host,
    [editors, scripts].filter((id): id is string => Boolean(id)),
  )
  await upsertApp(call, `${lockName}: published`, `${host}/published/*`, [bypass])
  return audience
}

/** Applications first: Access won't delete a policy an application uses. */
export async function unlockStudio(call: Call, { host, lockName }: Pick<Lock, 'host' | 'lockName'>): Promise<void> {
  const apps: { id: string; name: string; domain: string }[] = await call('GET', '/access/apps')
  const studioApps = apps.filter((app) => [lockName, `${lockName}: published`].includes(app.name))
  // One of those names locking another address is someone else's, and so are its policies.
  const elsewhere = studioApps.find((app) => !app.domain.startsWith(host))
  if (elsewhere) stop(`An Access application called "${elsewhere.name}" locks ${elsewhere.domain}, not ${host}: nothing was removed from Access.`)
  for (const app of studioApps) {
    await call('DELETE', `/access/apps/${app.id}`)
    console.log(`  removed: ${app.domain}`)
  }
  const policies: { id: string; name: string }[] = await call('GET', '/access/policies')
  for (const policy of policies.filter((policy) => policy.name.startsWith(`${lockName}: `))) {
    await call('DELETE', `/access/policies/${policy.id}`)
    console.log(`  removed: ${policy.name}`)
  }
}
