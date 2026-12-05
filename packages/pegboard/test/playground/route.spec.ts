import { describe, expect, it } from 'vite-plus/test'
import { partsMatching } from '../../playground/app/PartsList/scripts/partsMatching'
import { hrefTo, routeFromHash } from '../../playground/lib/route'

describe('The playground’s address', () => {
  it('names a part, or the front page', () => {
    expect([routeFromHash('#/number-field'), routeFromHash('#number-field'), routeFromHash('#/'), routeFromHash('')]).toEqual([
      { id: 'number-field' },
      { id: 'number-field' },
      { id: '' },
      { id: '' },
    ])
    expect([hrefTo('tabs'), hrefTo()]).toEqual(['#/tabs', '#/'])
  })

  it('says when a part is in Props mode, and nothing else after its name', () => {
    expect([routeFromHash('#/base-buttons/props'), routeFromHash('#/base-buttons/elsewhere')]).toEqual([
      { id: 'base-buttons', view: 'props' },
      { id: 'base-buttons' },
    ])
    expect([hrefTo('base-buttons', 'props'), hrefTo('', 'props')]).toEqual(['#/base-buttons/props', '#/'])
  })
})

describe('The playground’s parts list', () => {
  const groups = [
    { label: 'Base', items: [{ name: 'Tabs', from: 'BaseTabs', api: ['BaseTabs'] }] },
    { label: 'Fields', items: [{ name: 'Number field', from: 'NumberField', api: ['NumberField', 'useScrub'] }] },
  ]

  it('keeps every kind while nothing is searched for', () => {
    expect(partsMatching(groups, '  ')).toBe(groups)
  })

  it('finds a part by its name or a name it documents, leaving out kinds with none', () => {
    expect(partsMatching(groups, 'scrub').map((group) => group.label)).toEqual(['Fields'])
    expect(partsMatching(groups, 'TAB')[0].items.map((item) => item.name)).toEqual(['Tabs'])
    expect(partsMatching(groups, 'nothing like it')).toEqual([])
  })
})
