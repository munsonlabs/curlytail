import { kitTokens } from '@curlytail/core/editing'

// Keys in a fixed order, so a prompt that starts with a kit keeps matching what a model's cache holds.
const sortedEntries = (object) => Object.entries(object ?? {}).sort(([a], [b]) => (a < b ? -1 : 1))

const describeProp = ({ type, default: value, options, accepts, description }) => ({
  type,
  ...(description && { description }),
  default: value,
  ...(options && { options }),
  ...(accepts && { accepts }),
})

const describeBlock = ([type, block]) => ({
  type,
  ...(block.label && { label: block.label }),
  ...(block.container && { container: true }),
  ...(block.clickable && { clickable: true }),
  props: Object.fromEntries(sortedEntries(block.props).map(([name, prop]) => [name, describeProp(prop)])),
})

const describeSource = ([id, source]) => ({
  id,
  ...(source.label && { label: source.label }),
  fields: Object.fromEntries(sortedEntries(source.fields).map(([name, { type, description }]) => [name, { type, ...(description && { description }) }])),
})

/** What a model needs to write widgets for `kit`, as plain JSON: its blocks with their props, its sources, themes and tokens. */
export function describeKit(kit) {
  return {
    ...(kit.id && { id: kit.id }),
    blocks: sortedEntries(kit.blocks).map(describeBlock),
    sources: sortedEntries(kit.sources).map(describeSource),
    themes: kit.themes.map((theme) => theme.id),
    tokens: kitTokens(kit).map((token) => ({ name: `--w-${token.name}`, default: token.default })),
  }
}
