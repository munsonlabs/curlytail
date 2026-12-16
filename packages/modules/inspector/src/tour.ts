import type { Studio } from '@curlytail/editor'
import { tourTarget } from '@curlytail/pegboard/tour'
import type { GuidedTourStep } from '@curlytail/pegboard/tour'
import { nodesIn } from './model/order'

const drawn = (id: string | undefined) => (id ? document.querySelector(`[data-frame-focused] [data-node-id="${CSS.escape(id)}"]`) : null)

// What the steps show on: a drawn Text bound to the data if there is one, else anything bound, else the first drawn.
function demoNode(studio: Studio) {
  if (!studio.selected) return undefined
  const nodes = nodesIn(studio.selected.root)
    .map(({ node }) => node)
    .filter((node) => node.id !== studio.selected!.root.id && drawn(node.id))
  return (nodes.find((node) => node.type === 'Text' && node.bind) ?? nodes.find((node) => node.bind) ?? nodes[0])?.id
}

export function tour(studio: Studio): GuidedTourStep[] {
  if (!studio.selected) return []
  const select = () => {
    studio.pointer = 'select'
    studio.selectNode(demoNode(studio))
  }
  const selected = () => drawn(studio.node)
  return [
    {
      target: selected,
      side: 'left',
      title: 'Click anything to edit it',
      body: 'Its editor, Design, opens beside it: the path up through its containers, then Content, Action, Show when and Style.',
      tips: ['Esc closes it', '⌘↑ and ⌘↓ move it among its siblings', '⌘D duplicates it, Backspace deletes it'],
      enter: select,
    },
    {
      target: selected,
      side: 'left',
      title: 'Drag to move',
      body: 'Drag any element: a line shows where it lands between its neighbours, and a dashed box that it drops into a container.',
      enter: select,
    },
    {
      target: tourTarget('panel-layers'),
      side: 'right',
      title: 'Layers',
      body: 'The whole widget as a tree: select a row, drag rows to move them, and reach what isn’t on screen, hidden in a variant or empty for this sample.',
      tips: ['L opens and closes it'],
      enter: () => {
        studio.selectNode(undefined)
        studio.showPanel('layers')
      },
    },
    {
      target: tourTarget('pointer'),
      side: 'top',
      title: 'Select, or try it',
      body: 'Try switches clicks from selecting to using the widget: buttons and links run their actions, and Actions in the bottom bar logs what they asked of your app.',
    },
  ]
}
