// An embed's address with the story's `params` on it, lists joined with commas, and the story's id.
export function embedAddress(src: string | undefined, params: Record<string, string | string[]> | undefined, story: string): string {
  if (!src || !params) return src ?? ''
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) query.append(key, Array.isArray(value) ? value.join(',') : value)
  query.append('story', story)
  return `${src}${src.includes('?') ? '&' : '?'}${query}`
}
