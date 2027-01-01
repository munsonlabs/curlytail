import { describe, expect, it } from 'vite-plus/test'
import type { Plugin } from 'vite'
import { takingTurns } from '../src/vite/takingTurns'

const hook = (plugin: Plugin, name: 'buildStart' | 'buildEnd') => (plugin[name] as () => unknown)()

describe('builds taking turns', () => {
  it('starts a build only once the one reading its modules before it has read them, in the order they asked', async () => {
    const turn = takingTurns()
    const [studio, page, other] = [turn(), turn(), turn()]
    const started: string[] = []
    const starting = (name: string, plugin: Plugin) => Promise.resolve(hook(plugin, 'buildStart')).then(() => void started.push(name))
    const all = [starting('studio', studio), starting('page', page), starting('other', other)]
    await all[0]
    await new Promise((resolve) => setTimeout(resolve))
    expect(started).toEqual(['studio'])
    hook(studio, 'buildEnd')
    await all[1]
    expect(started).toEqual(['studio', 'page'])
    hook(page, 'buildEnd')
    await all[2]
    expect(started).toEqual(['studio', 'page', 'other'])
  })

  it('takes a turn again for a build started again, after the others waiting', async () => {
    const turn = takingTurns()
    const [studio, page] = [turn(), turn()]
    await hook(studio, 'buildStart')
    const pageStarts = Promise.resolve(hook(page, 'buildStart'))
    hook(studio, 'buildEnd')
    const studioAgain = Promise.resolve(hook(studio, 'buildStart'))
    await pageStarts
    let again = false
    void studioAgain.then(() => (again = true))
    await new Promise((resolve) => setTimeout(resolve))
    expect(again).toBe(false)
    hook(page, 'buildEnd')
    await studioAgain
    expect(again).toBe(true)
  })
})
