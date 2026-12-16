import { ServerError } from './serverError'

export async function bodyOf(request: Request): Promise<unknown> {
  const text = await request.text()
  if (!text) return {}
  try {
    return JSON.parse(text)
  } catch {
    throw new ServerError('Send JSON: the body isn’t.')
  }
}
