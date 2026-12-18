/** What a script sends to a locked server, read from its environment, so no token is ever typed into a command. */
export function serverHeaders(env = globalThis.process?.env ?? {}) {
  return env.CURLYTAIL_TOKEN ? { Authorization: `Bearer ${env.CURLYTAIL_TOKEN}` } : {}
}
