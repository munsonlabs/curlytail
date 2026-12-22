import { flushPromises, mount } from '@vue/test-utils'
import { h, ref } from 'vue'
import { describe, expect, it, vi } from 'vite-plus/test'
import type { Definition, LayoutDefinition } from '@curlytail/core'
import { copyFromTemplate } from '@curlytail/core/editing'
import {
  AppPage,
  AppMark,
  DraftCard,
  LibraryLoadError,
  changedTemplate,
  libraryKit,
  missingFromTemplate,
  providePageActions,
  readLibraryLook,
  templateStatus,
  templateUpdates,
} from '@curlytail/editor'
import { sampleFor } from '../src/page/sampleFor'
import { card, kit, quote, samples } from './fixtures'

const front: LayoutDefinition = { version: 1, id: 'front', name: 'Front', sections: [{ slots: [{ id: 'lead' }] }] }

describe('AppPage', () => {
  it('draws its crumbs, then its title and description over what it holds', () => {
    const page = mount(AppPage, {
      props: { title: 'Sport', description: 'Its widgets', crumbs: [{ label: 'Every library', to: '/' }, { label: 'Sport' }] },
      slots: { default: () => h('p', 'The widgets') },
    })
    expect(page.get('nav').text()).toContain('Every library')
    expect(page.get('h1').text()).toBe('Sport')
    expect(page.text()).toContain('Its widgets')
    expect(page.get('main').text()).toMatch(/Sport.*The widgets$/)
  })

  it('puts its actions in the header the frame keeps for them, or beside its title when there is none', async () => {
    const actions = () => h('button', 'Publish')
    const alone = mount(AppPage, { props: { title: 'Sport' }, slots: { actions } })
    expect(alone.get('header').text()).toContain('Publish')

    const target = document.createElement('div')
    document.body.append(target)
    mount({ setup: () => (providePageActions(ref(target)), () => h(AppPage, { title: 'Sport' }, { actions })) }, { attachTo: document.body })
    await flushPromises()
    expect(target.textContent).toBe('Publish')
  })
})

describe('AppMark', () => {
  it('draws the mark it is given, Curlytail’s without one, and an empty space while it is not known', () => {
    expect(mount(AppMark, { props: { mark: () => h('i', 'Ours') } }).text()).toBe('Ours')
    expect(mount(AppMark).find('svg').exists()).toBe(true)
    expect(
      mount(AppMark, { props: { mark: null } })
        .find('svg')
        .exists(),
    ).toBe(false)
  })
})

describe('DraftCard', () => {
  it('draws a widget in the library’s look on the first sample it takes', async () => {
    const looked = libraryKit(kit, { vars: { '--w-accent': 'red' } })
    const draft = mount(DraftCard, { props: { definition: card, kit: looked, samples }, attachTo: document.body })
    await vi.waitFor(() => expect(draft.find('[data-widget]').exists()).toBe(true))
    expect(draft.text()).toContain('Rail strike called off')
    expect(draft.get('[data-widget]').attributes('style')).toContain('--w-accent: red')
    draft.unmount()
  })

  it('says it has no sample when none takes it, and opens from its name', async () => {
    const draft = mount(DraftCard, { props: { definition: card, kit, samples: [{ type: 'quote' }] }, attachTo: document.body })
    await vi.waitFor(() => expect(draft.text()).toContain('No sample for this one yet'))
    await draft.get('button').trigger('click')
    expect(draft.emitted('open')).toHaveLength(1)
    draft.unmount()
  })
})

describe('LibraryLoadError', () => {
  it('says a library is not there, or that the server did not answer with a way to try again', async () => {
    const everyLibrary = { name: 'home' }
    expect(mount(LibraryLoadError, { props: { library: 'sport', everyLibrary, missing: true } }).text()).toContain('No library “sport”')
    const retry = vi.fn()
    const failed = mount(LibraryLoadError, { props: { library: 'sport', everyLibrary, error: 'Failed to fetch', retry } })
    expect(failed.text()).toContain('Failed to fetch')
    await failed.get('button').trigger('click')
    expect(retry).toHaveBeenCalled()
  })
})

describe('a library’s look', () => {
  it('reads its vars and icons together, {} for either the server could not give', async () => {
    const client = { theme: async () => ({ '--w-accent': 'red' }), icons: async () => Promise.reject(new Error('down')) }
    expect(await readLibraryLook(client, 'sport')).toEqual({ vars: { '--w-accent': 'red' }, icons: {} })
  })
})

describe('sampleFor', () => {
  it('is the first sample a widget’s match takes, and any for a component', () => {
    expect(sampleFor(samples, card)).toBe(samples[1])
    const component: Definition = { ...quote, kind: 'component' }
    expect(sampleFor(samples, component)).toBe(samples[0])
    expect(sampleFor([], component)).toEqual({})
  })
})

describe('an app’s template', () => {
  it('is what a library has not got of it', () => {
    const edited = { id: 'card', name: 'My card' }
    const own = { id: 'score' }
    expect(missingFromTemplate([card, quote], [edited, own])).toEqual([quote])
  })

  it('marks each copy its template has changed since, by id, and says how', () => {
    const changed = { ...front, name: 'Front page' }
    const updates = templateUpdates([copyFromTemplate(front), { ...front, id: 'own' }], [changed])
    expect([...updates.keys()]).toEqual([front.id])
    expect(templateStatus(updates.get(front.id))).toEqual({ label: 'Template updated', color: 'info' })
    expect(changedTemplate(updates, copyFromTemplate(front), false)).toEqual(changed)
    expect(changedTemplate(updates, copyFromTemplate(front), true)).toBeUndefined()
    expect(templateStatus({ gone: true })).toEqual({ label: 'No longer in the template', color: 'neutral' })
  })
})
