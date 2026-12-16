export const FONT_USES = [
  { token: '--w-font', label: 'Text', fallback: 'system-ui, sans-serif' },
  { token: '--w-font-heading', label: 'Headings', fallback: 'Georgia, serif' },
]

const fallbackFor = (token: string) => (FONT_USES.find((use) => use.token === token) ?? FONT_USES[0]!).fallback

const unquoted = (family: string) => family.trim().replace(/^["']|["']$/g, '')

export function stackWith(family: string, token: string, current?: string) {
  const rest = String(current ?? '')
    .split(',')
    .map((each) => each.trim())
    .filter((each) => each && each !== 'inherit' && unquoted(each).toLowerCase() !== family.toLowerCase())
  return [`"${family}"`, ...(rest.length ? rest : [fallbackFor(token)])].join(', ')
}

export const usesFamily = (value: string | undefined, family: string) =>
  unquoted(String(value ?? '').split(',')[0]).toLowerCase() === family.toLowerCase()
