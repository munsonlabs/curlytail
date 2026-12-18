import { iconNames } from '@curlytail/core/editing'
import type { Definition, Kit, TreeNode } from '@curlytail/core'

// The names a kit's set draws, or none to check against: a kit with no set, its own set, or a list that didn't load.
export async function iconNamesFor(kit: Kit, fetchFile: typeof fetch = globalThis.fetch): Promise<Set<string> | undefined> {
  const listed = await iconNames(kit.icons?.base, kit, fetchFile)?.catch(() => undefined)
  return listed?.length ? new Set(listed) : undefined
}

const nodesOf = (node: TreeNode): TreeNode[] => [node, ...(node.children ?? []).flatMap(nodesOf)]

// The set a node draws its icons from when it names another than its library's (a prop of `format: 'icon-set'`).
export function ownIconSet(node: TreeNode, kit: Kit): string | undefined {
  const prop = Object.entries(kit.blocks[node.type]?.props ?? {}).find(([, spec]) => spec.format === 'icon-set')?.[0]
  const set = prop && node.props?.[prop]
  return typeof set === 'string' && set && set !== kit.icons?.base ? set : undefined
}

// Each icon a widget names as a fixed value from its library's set; a bound one is the data's.
function namedIcons(widget: Definition, kit: Kit) {
  return nodesOf(widget.root)
    .filter((node) => !ownIconSet(node, kit))
    .flatMap((node) =>
      Object.entries(kit.blocks[node.type]?.props ?? {}).flatMap(([prop, spec]) => {
        const name = node.props?.[prop]
        return spec.format === 'icon' && typeof name === 'string' && name && !node.bind?.[prop] ? [{ node, prop, name }] : []
      }),
    )
}

const wordsOf = (name: string) =>
  name
    .toLowerCase()
    .split(/[-_\s]+/)
    .filter(Boolean)

// The fewest letters to add, take away or change to make one name the other.
function editsApart(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, at) => at)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1))
    row = next
  }
  return row[b.length]!
}

function inAnotherOrder(name: string, all: readonly string[]): string[] {
  const words = wordsOf(name)
  return all.filter((other) => {
    const theirs = wordsOf(other)
    return other !== name && theirs.length === words.length && words.every((word) => theirs.includes(word))
  })
}

// The set's names nearest one it hasn't got: its words in another order first, then the fewest edits away.
export function nearestIcons(name: string, names: Iterable<string>, most = 3): string[] {
  const all = [...names]
  const sameWords = inAnotherOrder(name, all)
  if (sameWords.length) return sameWords.slice(0, most)
  const near = Math.max(2, Math.floor(name.length / 3))
  return all
    .map((other) => ({ other, apart: editsApart(name, other) }))
    .filter(({ apart }) => apart <= near)
    .sort((a, b) => a.apart - b.apart || (a.other < b.other ? -1 : 1))
    .slice(0, most)
    .map(({ other }) => other)
}

// The one name a set surely means by one it hasn't got: the word plural or singular, how a set names its plain or media
// version (`bookmark-simple`, `player-play`), or the same words in another order. Nothing when it's only near.
export function sureIcon(name: string, names: Iterable<string>): string | undefined {
  const all = [...names]
  const known = new Set(all)
  const singular = name.endsWith('s') ? name.slice(0, -1) : undefined
  return [`${name}s`, singular, `${name}-simple`, `player-${name}`].find((other) => other && known.has(other)) ?? inAnotherOrder(name, all)[0]
}

// Each icon the widgets name that their library can't draw, with the names nearest it: none without the set's names.
export function iconAdvice(widgets: readonly Definition[], { kit, iconNames: names }: { kit: Kit; iconNames: Set<string> | undefined }): string[] {
  if (!names) return []
  const own = new Set([...Object.keys(kit.icons?.custom ?? {}), ...Object.keys(kit.icons?.map ?? {})])
  const setName = kit.icons?.base ?? 'its set'
  return widgets.flatMap((widget) =>
    namedIcons(widget, kit)
      .filter(({ name }) => !names.has(name) && !own.has(name))
      .map(({ node, prop, name }) => {
        const near = nearestIcons(name, names)
        const offer = near.length ? `: ${near.map((other) => `"${other}"`).join(', ')}` : ': name one it has'
        return `"${widget.id}": "${node.id}" names the icon "${name}" (${prop}), which ${setName} hasn't got, so it draws nothing${offer}`
      }),
  )
}
