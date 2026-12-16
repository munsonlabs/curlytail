import { flushPromises, mount } from '@vue/test-utils'
import { type VNodeChild, defineComponent, h } from 'vue'
import { describe, expect, it, vi } from 'vite-plus/test'
import { ModuleParts, createServices, moduleParts } from '@curlytail/editor'
import { type Host, type StudioModule, defineModule, madeOnce, provideHost, useHost } from '@curlytail/editor/host'

function hostOf(modules: StudioModule[]): Host {
  const services = createServices()
  const host = { modules, service: services.service, servicesWith: services.servicesWith, ...moduleParts(modules) } as unknown as Host
  for (const module of modules) services.add(module.provides?.(host))
  return host
}

function mountIn(host: Host, draw: () => VNodeChild) {
  return mount(
    defineComponent(() => draw),
    { global: { plugins: [{ install: (app) => provideHost(app, host) }] } },
  )
}

describe('defineModule', () => {
  it('takes what a module adds to a studio, as it is', () => {
    const notes = { name: 'notes', pages: [{ path: '/libraries/:library/notes', name: 'notes', component: async () => ({ render: () => null }) }] }
    expect(defineModule(notes)).toBe(notes)
  })

  it('throws a sentence naming a key the studio doesn’t read, and a module with no name', () => {
    expect(() => defineModule({ name: 'notes', page: [] } as unknown as StudioModule)).toThrow(
      '[curlytail] The module “notes” has “page”, which the studio doesn’t read.',
    )
    expect(() => defineModule({ name: '' })).toThrow('[curlytail] A module needs a name.')
  })
})

describe('ModuleParts', () => {
  it('draws each module’s part at a place, with the place’s props', async () => {
    const card = (who: string) => async () => ({
      props: ['library'],
      render(this: { library: string }) {
        return h('p', `${who} on ${this.library}`)
      },
    })
    const modules = [
      defineModule({ name: 'releases', parts: { 'home-actions': card('Releases') } }),
      defineModule({ name: 'layouts', parts: { 'library-card': card('Layouts') } }),
      defineModule({ name: 'ai', parts: { 'home-actions': card('Ask') } }),
    ]
    const page = mountIn(hostOf(modules), () => h(ModuleParts, { place: 'home-actions', library: 'sport' }))
    await vi.waitFor(() => expect(page.findAll('p').map((part) => part.text())).toEqual(['Releases on sport', 'Ask on sport']))
  })

  it('loads nothing of a module’s until its part is drawn', async () => {
    const load = vi.fn(async () => ({ render: () => h('p', 'Drawn') }))
    const host = hostOf([defineModule({ name: 'releases', parts: { 'home-actions': load } })])
    expect(host.partsAt('home-actions')).toHaveLength(1)
    expect(load).not.toHaveBeenCalled()
    const page = mountIn(host, () => h(ModuleParts, { place: 'home-actions' }))
    await flushPromises()
    expect(load).toHaveBeenCalledTimes(1)
    expect(page.text()).toBe('Drawn')
  })

  it('fetches a place’s parts once when asked whether they’re ready, then draws them the moment it’s mounted', async () => {
    const load = vi.fn(async () => ({ render: () => h('p', 'Drawn') }))
    const host = hostOf([defineModule({ name: 'releases', parts: { 'home-actions': load } })])
    expect(host.partsReady('home-actions')).toBe(false)
    expect(host.partsReady('home-actions')).toBe(false)
    await flushPromises()
    expect(host.partsReady('home-actions')).toBe(true)
    expect(load).toHaveBeenCalledTimes(1)
    expect(mountIn(host, () => h(ModuleParts, { place: 'home-actions' })).text()).toBe('Drawn')
  })
})

describe('useHost', () => {
  it('answers another module’s service, or nothing when none provides it', () => {
    const releases = defineModule({ name: 'releases', provides: () => ({ releases: { channels: () => ['live'] } }) })
    let found: unknown[] = []
    mountIn(hostOf([releases]), () => {
      const host = useHost()
      found = [host.service<{ channels: () => string[] }>('releases')?.channels(), host.service('layouts')]
      return null
    })
    expect(found).toEqual([['live'], undefined])
  })

  it('answers every service offering a function by a name', () => {
    const rows = (name: string) => defineModule({ name, provides: () => ({ [name]: { addressRows: () => [name] } }) })
    const host = hostOf([rows('releases'), defineModule({ name: 'ai', provides: () => ({ ai: { ask: () => '' } }) }), rows('webviews')])
    expect(host.servicesWith<{ addressRows: () => string[] }>('addressRows').flatMap((service) => service.addressRows())).toEqual([
      'releases',
      'webviews',
    ])
  })

  it('throws a sentence outside a studio', () => {
    expect(() => mount(defineComponent(() => (useHost(), () => null)))).toThrow(
      '[curlytail] useHost() is only for the pages and parts a studio draws.',
    )
  })
})

describe('madeOnce', () => {
  it('makes something once per key and gives the same one after', () => {
    const once = madeOnce()
    const make = vi.fn(() => ({}))
    expect(once('sport', make)).toBe(once('sport', make))
    expect(once('news', make)).not.toBe(once('sport', make))
    expect(make).toHaveBeenCalledTimes(2)
  })
})
