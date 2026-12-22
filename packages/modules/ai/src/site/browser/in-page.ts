/**
 * What runs inside the page, not in Node: Playwright sends each function to the browser as its source, so each one
 * keeps everything it uses inside itself, and imports nothing.
 */

/**
 * Run in the page: takes away what sits over it (consent banners, sign-up dialogs, sticky bars), so the pictures and
 * the outline are of the page itself.
 */
export function clearOverlays(): void {
  const OVER = '[aria-modal="true"], dialog, [id*="consent" i], [class*="consent" i], [id*="cookie" i], [class*="cookie" i], [id*="onetrust" i]'
  document.querySelectorAll(OVER).forEach((element) => element.remove())
  for (const element of document.querySelectorAll('body *')) {
    const { position } = getComputedStyle(element)
    if (position === 'fixed' || position === 'sticky') element.remove()
  }
  for (const element of [document.documentElement, document.body]) element.style.setProperty('overflow', 'visible', 'important')
}

/** An element of the drawn outline: its tag, its size where that says something, its own text and its styles. */
interface OutlineNode {
  tag: string
  size: string
  text?: string
  styles: string[]
  children: OutlineNode[]
}

/**
 * Run in the page: an outline of what's drawn in its main content. Each element is its tag, its size where it's a
 * picture or a box of its own, its text cut short, and the styles that make it look as it does: type where it differs
 * from its parent's, and its own background, border, corners, padding, margins and layout, and where it sits when it's laid
 * over something.
 */
export function outlineDrawn(max: number): string {
  const SKIPPED = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'IFRAME', 'NAV', 'FOOTER', 'SOURCE', 'LINK', 'META', 'BR', 'HEAD'])
  const PICTURES = new Set(['IMG', 'VIDEO', 'SVG', 'PICTURE', 'CANVAS'])
  const TYPE = ['font-family', 'font-size', 'font-weight', 'font-style', 'line-height', 'letter-spacing', 'text-transform', 'color']
  const PLAIN: Record<string, string> = { 'font-style': 'normal', 'letter-spacing': 'normal', 'text-transform': 'none' }
  const SIDES = ['top', 'right', 'bottom', 'left'] as const
  const cut = (text: string, most: number) => (text.length > most ? `${text.slice(0, most)}…` : text)
  const px = (value: string) => Math.round(parseFloat(value))
  // The most of a margin that's room between things; more is a page centring itself, or pushing a thing aside.
  const MAX_MARGIN = 64

  const drawn = (box: DOMRect, style: CSSStyleDeclaration) =>
    style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) > 0 && box.width > 1 && box.height > 1
  const ownText = (element: Element) =>
    [...element.childNodes]
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => (node.textContent ?? '').trim())
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()

  /** Type an element with text of its own sets apart from its parent's: what makes a headline a headline. */
  function typeOf(style: CSSStyleDeclaration, parent: CSSStyleDeclaration | undefined): string[] {
    const said = (name: string) => (name === 'font-family' ? style.fontFamily.split(',')[0].trim() : style.getPropertyValue(name))
    return TYPE.filter((name) => style.getPropertyValue(name) !== parent?.getPropertyValue(name) && said(name) !== PLAIN[name]).map(
      (name) => `${name}:${said(name)}`,
    )
  }

  /** A box's own look and layout: what makes a card a card, or a badge a badge. */
  function boxOf(style: CSSStyleDeclaration): string[] {
    const parts: string[] = []
    if (style.backgroundColor !== 'rgba(0, 0, 0, 0)') parts.push(`background:${style.backgroundColor}`)
    for (const side of SIDES) {
      const width = px(style.getPropertyValue(`border-${side}-width`))
      if (width) parts.push(`border-${side}:${width}px ${style.getPropertyValue(`border-${side}-color`)}`)
    }
    if (px(style.borderTopLeftRadius)) parts.push(`border-radius:${style.borderTopLeftRadius}`)
    if (style.padding !== '0px') parts.push(`padding:${style.padding}`)
    // The room it keeps from what's beside it, where that's a gap and not a page centring itself (a margin of auto).
    const margins = SIDES.map((side) => px(style.getPropertyValue(`margin-${side}`)))
    if (margins.some(Boolean) && margins.every((margin) => Math.abs(margin) <= MAX_MARGIN)) parts.push(`margin:${style.margin}`)
    if (style.display.includes('flex')) parts.push(`flex:${style.flexDirection}`, ...(px(style.gap) ? [`gap:${style.gap}`] : []))
    if (style.display.includes('grid'))
      parts.push(`grid:${style.gridTemplateColumns.split(' ').length} columns`, ...(px(style.gap) ? [`gap:${style.gap}`] : []))
    // Laid over something (a flag on a picture): the edges it's near and how far in, so it's inset as the page insets
    // it. The far edges are only the rest of the box.
    if (style.position === 'absolute') {
      const near = SIDES.filter((side) => Math.abs(px(style[side])) <= MAX_MARGIN)
      parts.push('position:absolute', ...near.map((side) => `${side}:${style[side]}`))
    }
    if (style.boxShadow !== 'none') parts.push('shadow')
    return parts
  }

  /** A picture: its size, which is its shape, and its corners. */
  const pictureOf = (tag: string, size: string, style: CSSStyleDeclaration): OutlineNode => ({
    tag,
    size,
    styles: px(style.borderTopLeftRadius) ? [`border-radius:${style.borderTopLeftRadius}`] : [],
    children: [],
  })

  /** An element as a node of the outline, or nothing when it isn't drawn. */
  function nodeOf(element: Element, parentStyle: CSSStyleDeclaration | undefined): OutlineNode | undefined {
    if (SKIPPED.has(element.tagName.toUpperCase())) return undefined
    const style = getComputedStyle(element)
    const box = element.getBoundingClientRect()
    if (!drawn(box, style)) return undefined
    const tag = element.tagName.toLowerCase()
    const size = `${Math.round(box.width)}x${Math.round(box.height)}`
    if (PICTURES.has(element.tagName.toUpperCase())) return pictureOf(tag, size, style)
    const text = ownText(element)
    const children = [...element.children].map((child) => nodeOf(child, style)).filter((child) => child !== undefined)
    const look = boxOf(style)
    const styles = [...(text ? typeOf(style, parentStyle) : []), ...look]
    return { tag, size: look.length ? size : '', text: cut(text, 50), styles, children }
  }

  /** Without the wrappers that say nothing: one with no text or style of its own stands for its only child. */
  function withoutWrappers(node: OutlineNode): OutlineNode {
    const children = node.children.map(withoutWrappers)
    if (!node.text && !node.styles.length && children.length === 1) return children[0]
    return { ...node, children }
  }

  /** What a node is, apart from its words and exact size: two story cards have the same shape. */
  const shapeOf = (node: OutlineNode): string => `${node.tag}{${node.styles.join(';')}}(${node.children.map(shapeOf).join('')})`

  const seen = new Map<string, number>()
  let length = 0
  function write(node: OutlineNode): string {
    if (length > max) return ''
    const shape = shapeOf(node)
    const times = seen.get(shape) ?? 0
    seen.set(shape, times + 1)
    const open = `<${node.tag}${node.size ? ` ${node.size}` : ''}${node.styles.length ? ` style="${node.styles.join(';')}"` : ''}>`
    // Seen twice already, and big enough to be a thing of its own: named, not written out again.
    if (times >= 2 && shape.length > 120) return times === 2 ? `<${node.tag}: more like the last two>` : ''
    const written = `${open}${node.text ?? ''}${node.children.map(write).join('')}</${node.tag}>`
    length += open.length + (node.text?.length ?? 0)
    return written
  }

  const root = document.querySelector('main') ?? document.body
  const top = nodeOf(root, undefined)
  return top ? write(withoutWrappers(top)).slice(0, max) : ''
}
