// Served because the origin couldn't answer: still never cached by a browser, and saying it's a kept copy.
export function keptCopy(kept: Response): Response {
  const response = new Response(kept.body, kept)
  response.headers.set('Cache-Control', 'no-cache')
  response.headers.set('X-Served-From', 'kept: the origin could not answer')
  return response
}

export const neverChanges = (response: Response) => /\bimmutable\b/.test(response.headers.get('Cache-Control') ?? '')

// A copy to keep: one that can change is kept for `keptFor` seconds, whatever it told browsers.
export function copyToKeep(response: Response, keptFor: number): Response {
  const copy = new Response(response.clone().body, response)
  if (!neverChanges(response)) copy.headers.set('Cache-Control', `public, max-age=${keptFor}`)
  return copy
}
