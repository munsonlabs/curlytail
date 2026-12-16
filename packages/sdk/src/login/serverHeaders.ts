type Environment = Record<string, string | undefined>

const processEnv = (): Environment => (globalThis as { process?: { env: Environment } }).process?.env ?? {}

// From the environment, so no secret is ever in a command's arguments, where the shell's history and the process list show it.
export function serverHeaders(env: Environment = processEnv()): Record<string, string> {
  const { CURLYTAIL_TOKEN: token, CURLYTAIL_PASSWORD: password, CF_ACCESS_CLIENT_ID: id, CF_ACCESS_CLIENT_SECRET: secret } = env
  if (token && password) throw new Error('[curlytail] Set CURLYTAIL_TOKEN or CURLYTAIL_PASSWORD, not both: a server is locked with one.')
  return {
    ...(token && { Authorization: `Bearer ${token}` }),
    // The browser's login box sends a user's name too; the server checks only the password.
    ...(password && { Authorization: `Basic ${btoa(`curlytail:${password}`)}` }),
    ...(id && secret && { 'CF-Access-Client-Id': id, 'CF-Access-Client-Secret': secret }),
  }
}
