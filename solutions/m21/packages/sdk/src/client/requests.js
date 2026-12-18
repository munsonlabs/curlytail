import { ServerError } from '../server/serverError.js'

/**
 * Requests to the server at `base`, each sent with `headers` (an object, or a function read each time) and answered
 * with JSON. What the server refused is thrown as a `ServerError`: its sentence and its status. One that never
 * answered is status 0.
 */
export function createRequests({ base = '', headers = {} } = {}) {
  const at = (path) => `${base.replace(/\/$/, '')}${path}`
  const sent = () => ({ 'Content-Type': 'application/json', ...(typeof headers === 'function' ? headers() : headers) })

  async function api(method, path, body) {
    const init = { method, headers: sent(), ...(body !== undefined && { body: JSON.stringify(body) }) }
    const response = await fetch(at(path), init).catch(() => {
      throw new ServerError(`${at(path)} didn’t answer: is the server up?`, 0)
    })
    const answer = await response.json().catch(() => ({}))
    if (!response.ok) throw new ServerError(typeof answer.error === 'string' ? answer.error : `The server answered ${response.status}.`, response.status)
    return answer
  }

  return { api }
}
