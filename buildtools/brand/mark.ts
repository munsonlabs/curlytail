import type { Glyph } from './glyphs.ts'

export const LOGO_FILE = 'buildtools/brand/marks/curlytail.svg'
export const MARKS_FOLDER = 'buildtools/brand/marks'

// Where the logo sits on the mark's 32×32 square, and the seal in the corner it leaves free.
const LOGO_PLACE = 'translate(8.5 5) scale(1.9) translate(-41.4 -35.8)'
const SEAL = { x: 2, y: 2, size: 8, radius: 1.6 }

export interface MarkedPackage {
  folder: string
  id: string
}

/** Every path the logo's SVG draws, in order. */
export function logoPaths(svg: string): string[] {
  return [...svg.matchAll(/<path\b[^>]*\sd="([^"]+)"/g)].map(([, d]) => d!)
}

/**
 * Every Curlytail package, module and app: the example's are an app's own, and a `@munsonlabs/` package (shipkit) is
 * kept here but isn't Curlytail's, so neither wears a mark of it.
 */
export function markedPackages(folders: { folder: string; name: string }[]): MarkedPackage[] {
  return folders
    .filter(({ folder, name }) => /^(packages|apps)\//.test(folder) && !folder.startsWith('apps/example') && !name.startsWith('@munsonlabs/'))
    .map(({ folder, name }) => ({ folder, id: name.replace(/^@curlytail\//, '') }))
}

function glyphShapes({ line, fill }: Glyph): string {
  const stroked = line ? `<path d="${line}" fill="none" stroke="#000" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round"/>` : ''
  const filled = fill ? `<path d="${fill}" fill="#000"/>` : ''
  return stroked + filled
}

/** A mark: the logo, and beside it the seal with `glyph` cut through it. */
export function drawMark(logo: string[], glyph: Glyph): string {
  const { x, y, size, radius } = SEAL
  const seal = `x="${x}" y="${y}" width="${size}" height="${size}" rx="${radius}"`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="176" height="176" viewBox="0 0 32 32" role="img" aria-label="Curlytail ${glyph.name}">
  <style>
    .logo { fill: #2e9460; }
    .seal { fill: #1f2328; }
    @media (prefers-color-scheme: dark) {
      .logo { fill: #4cb07c; }
      .seal { fill: #f0f6fc; }
    }
  </style>
  <defs>
    <mask id="glyph" maskUnits="userSpaceOnUse" x="0" y="0" width="32" height="32">
      <rect ${seal} fill="#fff"/>
      <g transform="translate(${x} ${y})">${glyphShapes(glyph)}</g>
    </mask>
  </defs>
  <g class="logo" transform="${LOGO_PLACE}">
${logo.map((d) => `    <path d="${d}"/>`).join('\n')}
  </g>
  <rect class="seal" ${seal} mask="url(#glyph)"/>
</svg>
`
}

/** Each package's mark by its file name, and the packages with no glyph to draw one with. */
export function drawMarks(packages: MarkedPackage[], glyphs: Record<string, Glyph>, logo: string[]) {
  const marks = new Map<string, string>()
  const unglyphed: string[] = []
  for (const { folder, id } of packages) {
    const glyph = glyphs[id]
    if (glyph) marks.set(`${id}.svg`, drawMark(logo, glyph))
    else unglyphed.push(`${folder} (${id})`)
  }
  return { marks, unglyphed }
}
