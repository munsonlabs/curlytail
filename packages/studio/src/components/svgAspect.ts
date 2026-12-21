const rootTag = (svg: string) => /<svg\b[^>]*>/i.exec(svg)?.[0] ?? ''

const attribute = (tag: string, name: string) => new RegExp(`\\s${name}\\s*=\\s*["']([^"']*)["']`, 'i').exec(tag)?.[1]

const positive = (value: number) => Number.isFinite(value) && value > 0

export function svgAspect(svg: string): string {
  const tag = rootTag(svg)
  const [, , boxWidth = NaN, boxHeight = NaN] = (attribute(tag, 'viewBox') ?? '')
    .trim()
    .split(/[\s,]+/)
    .map(Number)
  if (positive(boxWidth) && positive(boxHeight)) return `${boxWidth} / ${boxHeight}`
  const width = parseFloat(attribute(tag, 'width') ?? '')
  const height = parseFloat(attribute(tag, 'height') ?? '')
  return positive(width) && positive(height) ? `${width} / ${height}` : '1'
}
