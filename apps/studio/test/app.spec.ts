import { describe, expect, it } from 'vite-plus/test'
import { studioModules } from '../src/modules'
import { serverModules } from '../functions/[[path]]'

describe('the studio as it’s deployed', () => {
  it('lists the modules its pages and its server have: builds and releases in both, the inspector and layouts the pages’ alone, extensions the server’s', () => {
    expect([studioModules.map((module) => module.name), serverModules.map((module) => module.name)]).toEqual([
      ['builds', 'inspector', 'layouts', 'releases'],
      ['builds', 'extensions', 'releases'],
    ])
  })
})
