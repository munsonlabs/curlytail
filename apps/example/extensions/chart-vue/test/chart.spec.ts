import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'
import { beforeAll, describe, expect, it } from 'vite-plus/test'
import { withModules } from '@curlytail/core/editing'
import { unzipExtension, zipExtension } from '@curlytail/core/extensions'
import { shareModules } from '@curlytail/core/shared'
import { exampleKit } from 'example-kit'
import { barsOf, labelsOf, valuesOf } from '../src/chart'

const FOLDER = join(import.meta.dirname, '..')
const BUILT = join(FOLDER, 'dist', 'chart.js')

beforeAll(async () => {
  await build({ configFile: join(FOLDER, 'vite.config.ts'), root: FOLDER, logLevel: 'silent' })
}, 60_000)

describe('the Chart’s numbers', () => {
  it('reads its values as a list or as text, leaving out what isn’t a number', () => {
    expect(valuesOf([1, '2', 'x'])).toEqual([1, 2])
    expect(valuesOf('4, 8, , 15')).toEqual([4, 8, 15])
    expect(labelsOf('Mon, Tue')).toEqual(['Mon', 'Tue'])
  })

  it('draws the tallest value the full height, none below zero', () => {
    const bars = barsOf([5, 10, -3], { width: 100, height: 50, gap: 5 })
    expect(bars.map((bar) => bar.h)).toEqual([25, 50, 0])
    expect(bars[1]!.x).toBeCloseTo(35)
    expect(barsOf([], { width: 100, height: 50 })).toEqual([])
  })
})

describe('the Chart, built', () => {
  it('asks the page for its Vue, with none of its own in it', () => {
    const code = readFileSync(BUILT, 'utf8')
    expect(code).toContain('globalThis.__curlytail.load("vue")')
    expect(code).not.toContain('__v_skip')
  })

  it('zips to a bundle the Extensions page takes, whose block joins the example’s kit, drawn by its element with the page’s Vue', async () => {
    expect(unzipExtension(zipExtension({ 'chart.js': readFileSync(BUILT) }))).toMatchObject({ bundle: { manifest: { entry: 'chart.js' } } })
    shareModules()
    const { kit, added, failed } = await withModules(exampleKit, [pathToFileURL(BUILT).href], (url) => import(/* @vite-ignore */ url))
    expect([added.map((each) => each.blocks), failed]).toEqual([[['Chart']], []])
    expect(kit.blocks.Chart).toMatchObject({ group: 'Charts', props: { kind: { options: ['bar', 'line'] } } })

    const chart = Object.assign(document.createElement('chart-vue'), { values: [3, 6], labels: ['Mon', 'Tue'] })
    document.body.append(chart)
    await new Promise((resolve) => setTimeout(resolve))
    expect(chart.shadowRoot!.querySelectorAll('.chart-bar')).toHaveLength(2)
    expect(chart.shadowRoot!.querySelector('.chart-labels')!.textContent).toBe('MonTue')
  })
})
