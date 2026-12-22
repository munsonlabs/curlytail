import { describe, expect, it } from 'vite-plus/test'
import { modules } from '../src/modules'

describe('the studio as it’s deployed', () => {
  it('lists every module once, each its studio part on the page: its routes a list to show, never a server’s to answer', () => {
    expect(modules.map((module) => module.name)).toEqual(['ai', 'builds', 'extensions', 'inspector', 'layouts', 'releases', 'webviews'])
    expect(modules.filter((module) => 'routes' in module && typeof module.routes === 'function')).toEqual([])
  })
})
