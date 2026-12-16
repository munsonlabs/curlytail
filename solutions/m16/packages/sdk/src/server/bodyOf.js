import { ServerError } from './serverError.js'

/** A request's body as JSON, `{}` when it has none; one that isn't JSON is refused in a sentence. */
export async function bodyOf(request) {
  const text = await request.text()
  if (!text) return {}
  try {
    return JSON.parse(text)
  } catch {
    throw new ServerError('Send JSON: the body isn’t.')
  }
}
