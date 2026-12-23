import { describe, expect, it } from 'vite-plus/test'
import { allModules } from '@curlytail/studio/modules'
import releases from '@curlytail/studio/modules/releases'
import { serverParts } from './everyModuleBut'

describe('the modules, an entry each', () => {
  it('names each the same on the page and on the server, so one list serves both', () => {
    expect(allModules.map((module) => module.name)).toEqual(serverParts.map((module) => module.name))
    expect(allModules.map((module) => module.name)).toEqual(['ai', 'builds', 'extensions', 'inspector', 'layouts', 'releases', 'webviews'])
  })

  it('is its studio part on a page: what it draws, its routes a list to show', () => {
    expect(allModules).toContain(releases)
    expect(Array.isArray(releases.routes)).toBe(true)
  })

  it('is its server part on the server: its routes answered, or its name alone where it has none', () => {
    expect(serverParts.filter((module) => typeof module.routes === 'function').map((module) => module.name)).toEqual([
      'ai',
      'builds',
      'extensions',
      'releases',
    ])
    expect(serverParts.filter((module) => !module.routes)).toEqual([{ name: 'inspector' }, { name: 'layouts' }, { name: 'webviews' }])
  })
})
