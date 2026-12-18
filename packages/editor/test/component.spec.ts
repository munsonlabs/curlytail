import { DOMWrapper, flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import type { Definition } from '@curlytail/core'
import { CurlytailStudio } from '@curlytail/editor'
import { card, kit, samples } from './fixtures'

const teaser: Definition = {
  version: 2,
  id: 'teaser',
  kind: 'component',
  props: { title: { type: 'string' } },
  root: { id: 'line', type: 'Text', bind: { text: 'props.title' }, if: '!props.title' },
  variants: [{ id: 'titled', when: { if: 'props.title' }, overrides: {} }],
}
const uses: Definition = { version: 2, id: 'uses', name: 'Uses it', root: { id: 'use', type: 'teaser', props: { title: 'Hi' } } }

const mountStudio = (widgets: Definition[], more: Record<string, unknown> = {}) =>
  mount(CurlytailStudio, { props: { kit, widgets, samples, tour: false, ...more }, attachTo: document.body })
// A popover's drawn outside the studio, so its parts are found in the page.
const inPage = (selector: string) => new DOMWrapper(document.querySelector<HTMLElement>(selector)!)
const lastWidgets = (wrapper: ReturnType<typeof mountStudio>) => wrapper.emitted<[Definition[]]>('update:widgets')!.at(-1)![0]

describe('a component’s props', () => {
  it('rename every binding of its own that reads the one renamed', async () => {
    const wrapper = mountStudio([teaser, uses])
    await wrapper.get('.component-props-button').trigger('click')
    const name = inPage('[data-prop-declared="title"] input')
    await name.setValue('heading')
    await name.trigger('change')
    const renamed = lastWidgets(wrapper)[0]!
    expect(renamed.props).toEqual({ heading: { type: 'string' } })
    expect(renamed.root).toMatchObject({ bind: { text: 'props.heading' }, if: '!props.heading' })
    expect(renamed.variants![0]!.when).toEqual({ if: 'props.heading' })
    wrapper.unmount()
  })

  it('list what uses the component, each opened from there', async () => {
    const wrapper = mountStudio([teaser, uses, card])
    await wrapper.get('.used-by-button').trigger('click')
    const used = inPage('.used-by')
    expect(used.text()).toContain('Used by 1: changing it changes them')
    expect(used.findAll('button').map((button) => button.text())).toEqual(['Uses it'])
    await used.get('button').trigger('click')
    expect(wrapper.emitted('update:selectedId')!.at(-1)).toEqual(['uses'])
    wrapper.unmount()
  })

  it('say when nothing uses it yet, and how to', async () => {
    const wrapper = mountStudio([teaser, card])
    await wrapper.get('.used-by-button').trigger('click')
    expect(inPage('.used-by').text()).toContain('Not used yet: add it to a widget like any block, from Insert.')
    wrapper.unmount()
  })
})

describe('a component on its own', () => {
  const headline: Definition = {
    version: 2,
    id: 'headline',
    kind: 'component',
    props: { title: { type: 'string', default: 'Untitled', example: 'Rail strike called off' }, loud: { type: 'boolean', default: false } },
    root: { id: 'line', type: 'Text', bind: { text: 'props.title' } },
    variants: [{ id: 'shouting', when: { if: 'props.loud' }, overrides: {} }],
  }
  const usingIt = (props: Record<string, unknown>): Definition => ({ version: 2, id: 'page', root: { id: 'use', type: 'headline', props } })
  const drawn = (wrapper: ReturnType<typeof mountStudio>) => wrapper.get('[data-frame-focused]')

  it('is drawn with its props’ examples, their defaults where they have none, which pick its variants', async () => {
    const wrapper = mountStudio([headline])
    await flushPromises()
    expect(drawn(wrapper).get('[data-node-id="line"]').text()).toBe('Rail strike called off')
    expect(drawn(wrapper).attributes('data-frame-variant')).toBe('base')
    wrapper.unmount()
    const loud = mountStudio([{ ...headline, props: { ...headline.props, loud: { type: 'boolean', example: true } } }])
    await flushPromises()
    expect(drawn(loud).attributes('data-frame-variant')).toBe('shouting')
    loud.unmount()
  })

  it('has a prop’s description and example set in its props, and Delete saying how many uses set it', async () => {
    const wrapper = mountStudio([headline, usingIt({ title: 'Hi' }), { ...usingIt({}), id: 'other' }])
    await wrapper.get('.component-props-button').trigger('click')
    const row = (label: string) =>
      new DOMWrapper(
        [...document.querySelectorAll<HTMLElement>('[data-prop-declared="title"] .inspector-row')].find((each) => each.textContent?.includes(label))!,
      )
    await row('Description').get('input').setValue('The words it leads with')
    await row('Description').get('input').trigger('change')
    await row('Example').get('input').setValue('Ferry back')
    await row('Example').get('input').trigger('change')
    expect(lastWidgets(wrapper)[0]!.props!.title).toEqual({
      type: 'string',
      default: 'Untitled',
      example: 'Ferry back',
      description: 'The words it leads with',
    })
    await flushPromises()
    expect(drawn(wrapper).get('[data-node-id="line"]').text()).toBe('Ferry back')
    await inPage('[data-prop-declared="title"] [aria-label="title\'s actions"]').trigger('click')
    await flushPromises()
    expect(document.body.textContent).toContain('Delete (set by 1)')
    wrapper.unmount()
  })
})

describe('a widget’s fetches', () => {
  const answering = vi.fn(
    async (_url: string) => new Response(JSON.stringify({ items: [{ title: 'One' }] }), { headers: { 'content-type': 'application/json' } }),
  )
  const fetchingKit = createKit({ sources: kit.sources ? Object.values(kit.sources) : [], fetch: answering })
  const fetching = (url: string): Definition => ({ ...card, fetch: { feed: { url } } })
  const row = (wrapper: ReturnType<typeof mountStudio>) => wrapper.getComponent({ name: 'FetchRow' })

  it('say why a URL can’t be fetched', async () => {
    const wrapper = mountStudio([fetching('ftp://example.com/feed')], { kit: fetchingKit })
    await wrapper.get('[data-panel-button="data"]').trigger('click')
    expect(row(wrapper).text()).toContain('needs a whole http or https URL')
    expect(row(wrapper).get('.fetch-row-try').attributes('disabled')).toBeDefined()
    wrapper.unmount()
  })

  it('say what’s wrong with each in its own row alone', async () => {
    const twoFetches = { ...card, fetch: { feed: { url: 'ftp://example.com/feed' }, scores: { url: 'https://example.com/scores.json' } } }
    const wrapper = mountStudio([twoFetches], { kit: fetchingKit })
    await wrapper.get('[data-panel-button="data"]').trigger('click')
    const rows = wrapper.findAllComponents({ name: 'FetchRow' }).map((each) => each.text().includes('needs a whole http or https URL'))
    expect(rows).toEqual([true, false])
    wrapper.unmount()
  })

  it('try one live, its answer shown as what can be bound', async () => {
    const wrapper = mountStudio([fetching('https://example.com/feed.json')], { kit: fetchingKit })
    await wrapper.get('[data-panel-button="data"]').trigger('click')
    await row(wrapper).get('.fetch-row-try').trigger('click')
    await flushPromises()
    expect(answering.mock.calls[0]?.[0]).toBe('https://example.com/feed.json')
    expect(row(wrapper).get('.fetch-row-answer').text()).toContain('fetch.feed.data.items.0.title')
    wrapper.unmount()
  })
})
