import { mount } from '@vue/test-utils'
import { type Component, type VNodeChild, defineComponent, h } from 'vue'
import { describe, expect, it, vi } from 'vite-plus/test'
import { ModuleParts } from '@curlytail/editor'
import { type Host, type StudioModule, defineModule, madeOnce, provideHost, useHost } from '@curlytail/editor/host'

// The little of a host these read: each place's parts, and the services, as a studio's host gives them.
function hostOf({ parts = {}, services = {} }: { parts?: Record<string, Component[]>; services?: Record<string, unknown> }): Host {
  return { partsAt: (place: string) => parts[place] ?? [], service: (name: string) => services[name] } as unknown as Host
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
  it('draws each module’s part at a place, with the place’s props', () => {
    const card = (who: string) => ({
      props: ['library'],
      render(this: { library: string }) {
        return h('p', `${who} on ${this.library}`)
      },
    })
    const host = hostOf({ parts: { 'home-actions': [card('Releases'), card('Ask')], 'library-card': [card('Layouts')] } })
    const page = mountIn(host, () => h(ModuleParts, { place: 'home-actions', library: 'sport' }))
    expect(page.findAll('p').map((part) => part.text())).toEqual(['Releases on sport', 'Ask on sport'])
  })
})

describe('useHost', () => {
  it('reaches the host’s services from a part, or nothing where none is given', () => {
    let found: unknown[] = []
    mountIn(hostOf({ services: { releases: { channels: () => ['live'] } } }), () => {
      const host = useHost()
      found = [host.service<{ channels: () => string[] }>('releases')?.channels(), host.service('layouts')]
      return null
    })
    expect(found).toEqual([['live'], undefined])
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
