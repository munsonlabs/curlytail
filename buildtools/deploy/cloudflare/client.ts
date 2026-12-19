import { required, stop, tick } from '../../script.ts'

const API = 'https://api.cloudflare.com/client/v4'

/** Answers the call's `result`, or throws with Cloudflare's errors. */
// oxlint-disable-next-line typescript/no-explicit-any -- Cloudflare's answers are read field by field where they're used
export type Call = (method: string, path: string, body?: object) => Promise<any>

export interface Login {
  token: string
  account: string
}

/** A token's permissions, as the dashboard names them. */
export const PERMISSION = {
  pages: 'Cloudflare Pages · Edit',
  workers: 'Workers Scripts · Edit',
  workersRead: 'Workers Scripts · Read',
  r2: 'Workers R2 Storage · Edit',
}

/** `permissions` are every one the command's calls need, named if the token isn't set. */
export function readLogin(permissions: string[]): Login {
  return {
    token: required('CLOUDFLARE_API_TOKEN', `make one in the dashboard (My Profile → API Tokens) with ${permissions.join(', ')}`),
    account: required('CLOUDFLARE_ACCOUNT_ID', "it's on the dashboard's home page, under Account ID"),
  }
}

export function cloudflareApi({ token, account }: Login): Call {
  return async function call(method, path, body) {
    const response = await fetch(`${API}/accounts/${account}${path}`, {
      method,
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      ...(body && { body: JSON.stringify(body) }),
    })
    const answer = await response.json().catch(() => ({}))
    if (!answer.success) {
      const why = answer.errors?.map((error: { message: string }) => error.message).join('; ') || `${response.status}`
      throw new Error(`${method} ${path}: ${why}`)
    }
    return answer.result
  }
}

export async function ensureBucket(call: Call, name: string): Promise<void> {
  const { buckets = [] } = await call('GET', '/r2/buckets').catch((error: Error) =>
    stop(`R2 isn't on, or the token can't reach it (${error.message}): turn R2 on in the dashboard, and let the token edit R2.`),
  )
  if (buckets.some((bucket: { name: string }) => bucket.name === name)) return console.log(`  there already ${tick()}`)
  await call('POST', '/r2/buckets', { name })
  console.log(`  made ${tick()}`)
}
