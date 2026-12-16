import { fileEnding } from './files'

export interface Face {
  file: string
  family: string
  weight: string
  style: string
}

export const FONT_FORMATS: Record<string, { type: string; format: string }> = {
  woff2: { type: 'font/woff2', format: 'woff2' },
  woff: { type: 'font/woff', format: 'woff' },
  ttf: { type: 'font/ttf', format: 'truetype' },
  otf: { type: 'font/otf', format: 'opentype' },
}

// Most specific first, so `ExtraBold` isn't read as `Bold`.
const WEIGHTS = [
  ['extralight|ultralight', '200'],
  ['extrabold|ultrabold', '800'],
  ['semibold|demibold', '600'],
  ['hairline|thin', '100'],
  ['light', '300'],
  ['regular|normal|book|roman', '400'],
  ['medium', '500'],
  ['bold', '700'],
  ['black|heavy', '900'],
]

const NOT_FAMILY = new RegExp(
  `(?:^|[-_ ])(?:${WEIGHTS.map(([words]) => words).join('|')}|italic|oblique|variable|var|vf|wght|ital|latin|latin-ext|webfont|v\\d+|\\d{3})(?=$|[-_ ])`,
  'gi',
)

const spaced = (text: string) =>
  text
    .replace(/[-_]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b(semi|demi|extra|ultra) (bold|light)\b/gi, '$1$2')
    .replace(/\s+/g, ' ')
    .trim()

// A guess from a file's name, for a person to correct.
export function faceFromFileName(name: string | undefined): Omit<Face, 'file'> {
  const base = (name ?? '')
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/\[[^\]]*\]/g, ' variable ')
    .replace(/([a-z])(Italic|Oblique)/g, '$1 $2')
  const words = spaced(base)
  const variable = /\b(variable|var|vf|wght)\b/i.test(words)
  const numbered = /\b([1-9]00)\b/.exec(words)?.[1]
  const named = WEIGHTS.find(([names]) => new RegExp(`\\b(?:${names})\\b`, 'i').test(words))?.[1]
  const family = spaced(spaced(base).replace(NOT_FAMILY, ' '))
  return {
    family: family ? family.replace(/\b[a-z]/g, (letter) => letter.toUpperCase()) : 'Font',
    weight: variable ? '100 900' : (numbered ?? named ?? '400'),
    style: /\bitalic\b/i.test(words) ? 'italic' : /\boblique\b/i.test(words) ? 'oblique' : 'normal',
  }
}

const WEIGHT = /^(?:normal|bold|[1-9]\d{0,2}(?: [1-9]\d{0,2})?)$/
const STYLES = ['normal', 'italic', 'oblique']

// Each goes into a stylesheet as it's written.
export function faceProblem({ family, weight, style }: Partial<Record<keyof Face, unknown>>): string | undefined {
  // Each would end the family's quotes in fonts.css, or start what comes after them: a backslash escapes the quote.
  if (typeof family !== 'string' || !family.trim() || family.length > 80 || /["';{}<>\n\r\\]/.test(family))
    return 'A font’s family is its name, without quotes or brackets.'
  if (typeof weight !== 'string' || !WEIGHT.test(weight))
    return 'A font’s weight is a number from 1 to 999 (400, 700), or two for a variable font (100 900).'
  if (typeof style !== 'string' || !STYLES.includes(style)) return 'A font’s style is normal, italic or oblique.'
  return undefined
}

const WEIGHT_NAMES: Record<string, string> = {
  100: 'Thin',
  200: 'ExtraLight',
  300: 'Light',
  400: 'Regular',
  500: 'Medium',
  600: 'SemiBold',
  700: 'Bold',
  800: 'ExtraBold',
  900: 'Black',
}

// None for a variable font or an unnamed weight: `local()` finds one file, and the wrong one would be drawn as this weight.
function localNames({ family, weight, style }: Omit<Face, 'file'>): string[] {
  const named = WEIGHT_NAMES[weight]
  if (!named) return []
  const slant = style === 'normal' ? '' : style[0].toUpperCase() + style.slice(1)
  const words = [named === 'Regular' && slant ? '' : named, slant].filter(Boolean)
  const plain = named === 'Regular' && !slant ? [family] : []
  return [...new Set([...plain, `${family} ${words.join(' ')}`, `${family.replace(/\s+/g, '')}-${words.join('')}`])]
}

const faceCss = (face: Face, at: (file: string) => string) =>
  `@font-face {
  font-family: "${face.family}";
  src: ${[...localNames(face).map((name) => `local("${name}")`), `url("${at(face.file)}") format("${FONT_FORMATS[fileEnding(face.file)]?.format ?? 'woff2'}")`].join(', ')};
  font-weight: ${face.weight};
  font-style: ${face.style};
  font-display: swap;
}`

export const fontsCss = (faces: Face[], at = (file: string) => `fonts/${file}`) => `${faces.map((face) => faceCss(face, at)).join('\n\n')}\n`

export const fontFamilies = (faces: Pick<Face, 'family'>[] = []) => [...new Set(faces.map((face) => face.family))]
