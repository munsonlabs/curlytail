/** How deep into an item it looks, and the longest value that's a choice rather than prose. */
const DEPTH = 3
const MAX_TEXT = 48

/** A value found at a path: in a list (a tag) or on its own. */
export type Choice = [path: string, value: string, tagged: boolean]

const isRecord = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value)

/** A value that could be a choice: yes or no, or a short word or two. Not prose, which runs over lines. */
const isChoice = (value: unknown): value is string | boolean =>
  typeof value === 'boolean' || (typeof value === 'string' && value.length <= MAX_TEXT && /^\S(.*\S)?$/.test(value))

/** Every choice in an item, with the path it's at. */
export function choicesIn(value: unknown, path = '', depth = 0, found: Choice[] = []): Choice[] {
  if (isChoice(value)) found.push([path, String(value), false])
  else if (Array.isArray(value)) value.filter(isChoice).forEach((item) => found.push([path, String(item), true]))
  else if (isRecord(value) && depth < DEPTH) {
    for (const [key, inner] of Object.entries(value)) choicesIn(inner, path ? `${path}.${key}` : key, depth + 1, found)
  }
  return found
}
