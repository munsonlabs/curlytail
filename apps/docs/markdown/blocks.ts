/** A piece of a page: Markdown as it's written, or a component the page names, with what's inside it. */
export type Block = { kind: 'markdown'; text: string } | { kind: 'component'; name: string; attributes: Record<string, string>; children: Block[] }

// `::note`, `:::steps{level="4"}`: a component holding the lines up to its closing `::` (as many colons as it opened with).
const OPENS = /^(:{2,})([a-z][\w-]*)(\{.*\})?\s*$/
// `:landing-hero`: a component alone on its line, holding nothing.
const ALONE = /^:([a-z][\w-]*)(\{.*\})?\s*$/
const FENCE = /^\s*(`{3,}|~{3,})/
const ATTRIBUTE = /([\w-]+)="([^"]*)"/g

// A fence closes on one of its own kind at least as long, so a ~~~ inside ``` is code.
function fenceAfter(line: string, fence: string | undefined): string | undefined {
  const marker = FENCE.exec(line)?.[1]
  if (!marker) return fence
  if (!fence) return marker
  return marker[0] === fence[0] && marker.length >= fence.length ? undefined : fence
}

function attributesOf(braces = ''): Record<string, string> {
  return Object.fromEntries([...braces.matchAll(ATTRIBUTE)].map(([, name, value]) => [name, value]))
}

/**
 * A page's Markdown as its blocks: the components it names (`::name{attributes}` … `::`, or
 * `:name` alone on a line) and the Markdown around and inside them. Nothing inside a fenced block of code is read.
 */
export function blocksOf(markdown: string): Block[] {
  const root: Block[] = []
  const open: { colons: string; children: Block[] }[] = []
  let lines: string[] = []
  let fence: string | undefined

  const here = () => open.at(-1)?.children ?? root
  const endMarkdown = () => {
    if (lines.some((line) => line.trim())) here().push({ kind: 'markdown', text: lines.join('\n') })
    lines = []
  }

  for (const line of markdown.split('\n')) {
    fence = fenceAfter(line, fence)
    const inCode = fence !== undefined
    const opens = inCode ? null : line.match(OPENS)
    const alone = inCode ? null : line.match(ALONE)
    const closes = !inCode && open.length > 0 && line.trim() === open.at(-1)!.colons
    if (opens) {
      endMarkdown()
      const component: Block = { kind: 'component', name: opens[2], attributes: attributesOf(opens[3]), children: [] }
      here().push(component)
      open.push({ colons: opens[1], children: component.children })
    } else if (closes) {
      endMarkdown()
      open.pop()
    } else if (alone) {
      endMarkdown()
      here().push({ kind: 'component', name: alone[1], attributes: attributesOf(alone[2]), children: [] })
    } else lines.push(line)
  }
  endMarkdown()
  return root
}
