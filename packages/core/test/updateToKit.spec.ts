import { describe, expect, it } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import type { Definition, Kit } from '@curlytail/core'
import { buildIssues, describeChange, kitManifest, manifestIssues, namesForBuilds, updateToKit, validateDefinition } from '@curlytail/core/editing'

// Since the drafts were written, Button's `activeLabel` became `pressedLabel` and its `active` was taken out.
function kitAfterRename(): Kit {
  const kit = createKit()
  const { activeLabel, active: _active, ...rest } = kit.blocks.Button!.props
  const pressedLabel = { ...activeLabel!, renamedFrom: 'activeLabel' }
  return { ...kit, blocks: { ...kit.blocks, Button: { ...kit.blocks.Button!, props: { ...rest, pressedLabel } } } }
}

const card: Definition = {
  version: 2,
  id: 'card',
  name: 'Card',
  root: {
    id: 'stack',
    type: 'Stack',
    children: [{ id: 'go', type: 'Button', props: { label: 'Save', active: true, activeLabel: 'Saved' } }],
  },
  variants: [{ id: 'wide', when: { size: ['wide'] }, overrides: { go: { props: { activeLabel: 'Kept' } } } }],
}

const goOf = (definition: Definition) => definition.root.children![0]!

describe('Update to the kit', () => {
  it('brings drafts up under the names the kit renamed, and takes out what it no longer has, in the tree and its variants', () => {
    const kit = kitAfterRename()
    const { drafts, changes } = updateToKit(kit, [card])
    const updated = drafts[0]!
    expect(goOf(updated).props).toEqual({ label: 'Save', pressedLabel: 'Saved' })
    expect(updated.variants![0]!.overrides!.go!.props).toEqual({ pressedLabel: 'Kept' })
    expect(changes.map(describeChange)).toEqual([
      'Card: Button\'s "activeLabel" is "pressedLabel"',
      'Card: Button\'s "activeLabel" is "pressedLabel" in variant "wide"',
      'Card: Button\'s "active" is taken out',
    ])
    expect(validateDefinition(kit, updated).filter((problem) => problem.severity !== 'warning')).toEqual([])
    expect(updateToKit(kit, drafts).changes).toEqual([])
  })

  it('takes out a dropped prop wherever it is: bound, or in a variant, writing nothing the part never had', () => {
    const kit = kitAfterRename()
    const bound: Definition = {
      ...card,
      variants: [{ id: 'wide', overrides: { go: { props: { active: false } } } }],
      root: { id: 'go', type: 'Button', bind: { active: 'story.isSaved', label: 'story.title' } },
    }
    const { drafts, changes } = updateToKit(kit, [bound])
    expect(drafts[0]!.root).toStrictEqual({ id: 'go', type: 'Button', bind: { label: 'story.title' } })
    expect(drafts[0]!.variants![0]!.overrides!.go).toStrictEqual({ props: {} })
    expect(changes.map(describeChange)).toEqual(['Card: Button\'s "active" is taken out', 'Card: Button\'s "active" is taken out in variant "wide"'])
  })

  it('answers the very list when nothing changed, and leaves a block the kit hasn’t got alone', () => {
    const odd: Definition = { ...card, id: 'odd', root: { id: 'x', type: 'Gizmo', props: { anything: 1 } }, variants: [] }
    const drafts = [card, odd]
    const result = updateToKit(createKit(), drafts)
    expect(result.drafts).toBe(drafts)
    expect(result.changes).toEqual([])
  })

  it('without dropUnknown, only brings drafts up, leaving a dropped prop for an editor to choose', () => {
    const kit = kitAfterRename()
    const opened = updateToKit(kit, [card], { dropUnknown: false }).drafts[0]!
    expect(goOf(opened).props).toEqual({ label: 'Save', active: true, pressedLabel: 'Saved' })
    const drafts = [opened]
    expect(updateToKit(kit, drafts, { dropUnknown: false }).drafts).toBe(drafts)
  })
})

describe('names for the builds out there', () => {
  it('writes a renamed prop under its old name while a build reads only that, which a newer build reads still', () => {
    const kit = kitAfterRename()
    const older = kitManifest(createKit())
    const saved = updateToKit(kit, [card]).drafts[0]!
    expect(manifestIssues(older, saved).map((problem) => problem.message)).toContain('Button has no prop "pressedLabel"')

    const { definition, changes } = namesForBuilds(kit, saved, [older, kitManifest(kit)])
    expect(goOf(definition).props).toEqual({ label: 'Save', activeLabel: 'Saved' })
    expect(definition.variants![0]!.overrides!.go!.props).toEqual({ activeLabel: 'Kept' })
    expect(changes).toEqual(['Button\'s "pressedLabel" is "activeLabel"', 'Button\'s "pressedLabel" is "activeLabel" in variant "wide"'])
    const builds = [
      { name: 'old', manifest: older },
      { name: 'new', manifest: kitManifest(kit) },
    ]
    expect(buildIssues(builds, [definition])).toEqual([])
  })

  it('answers the very definition once every build has the new names', () => {
    const kit = kitAfterRename()
    const saved = updateToKit(kit, [card]).drafts[0]!
    expect(namesForBuilds(kit, saved, [kitManifest(kit)]).definition).toBe(saved)
    expect(namesForBuilds(kit, saved).definition).toBe(saved)
  })
})
