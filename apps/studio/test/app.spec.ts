import { describe, expect, it } from 'vite-plus/test'
import { studioModules } from '../src/modules'
import { serverModules } from '../functions/[[path]]'

describe('the studio as it’s deployed', () => {
  it('lists the modules its pages and its server have: the AI, builds, extensions and releases in both, the inspector, layouts and webviews the pages’ alone', () => {
    expect([studioModules.map((module) => module.name), serverModules.map((module) => module.name)]).toEqual([
      ['ai', 'builds', 'extensions', 'inspector', 'layouts', 'releases', 'webviews'],
      ['ai', 'builds', 'extensions', 'releases'],
    ])
  })
})
