export interface AnswerPath {
  label: string
  value: string
}

export function answerPaths(answer: unknown, prefix: string, limit = 40): AnswerPath[] {
  const found: AnswerPath[] = []
  const visit = (value: unknown, path: string) => {
    if (found.length >= limit) return
    if (Array.isArray(value)) {
      found.push({ label: path, value: `a list of ${value.length}` })
      if (value.length) visit(value[0], `${path}.0`)
    } else if (value && typeof value === 'object') for (const [key, inner] of Object.entries(value)) visit(inner, `${path}.${key}`)
    else found.push({ label: path, value: String(value) })
  }
  visit(answer, prefix)
  return found
}
