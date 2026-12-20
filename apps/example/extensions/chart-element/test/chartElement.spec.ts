import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vite-plus/test'
import { withModules } from '@curlytail/core/editing'
import { unzipExtension, zipExtension } from '@curlytail/core/extensions'
import { exampleKit } from 'example-kit'
import extension, { pathOf } from '../chart-element.js'

const drawn = (values: unknown, label = 'Readers') => {
  const chart = document.createElement('chart-sparkline') as HTMLElement & { values: unknown; label: string }
  Object.assign(chart, { values, label })
  document.body.append(chart)
  return chart
}

describe('the Sparkline, a web component in one file', () => {
  it('draws a line from the lowest at the foot to the highest at the top, and none for one value', () => {
    expect(pathOf([0, 10], 200, 50)).toBe('M0.0,50.0 L200.0,0.0')
    expect(pathOf([5], 200, 50)).toBe('')
  })

  it('takes its values as a list or as text, leaving out what isn’t a number, and says its last', () => {
    const chart = drawn('1, 2, , x, 3')
    expect(chart.values).toEqual([1, 2, 3])
    expect(chart.shadowRoot!.querySelector('.last')!.textContent).toBe('3')
    expect(drawn([4, '5']).values).toEqual([4, 5])
  })

  it('shows its label as text, never as the page’s HTML', () => {
    const chart = drawn([1, 2], '<img src=x onerror=alert(1)>')
    expect(chart.shadowRoot!.querySelector('img')).toBeNull()
    expect(chart.shadowRoot!.querySelector('.label')!.textContent).toBe('<img src=x onerror=alert(1)>')
  })

  it('zips to a bundle the Extensions page takes, whose block joins the example’s kit drawn by its element', async () => {
    const zip = zipExtension({ 'chart-element.js': readFileSync(join(import.meta.dirname, '..', 'chart-element.js')) })
    expect(unzipExtension(zip)).toMatchObject({ bundle: { manifest: { entry: 'chart-element.js', styles: [] } } })
    const { kit, added, failed } = await withModules(exampleKit, ['chart-element.js'], async () => extension)
    expect([added, failed]).toEqual([[{ url: 'chart-element.js', blocks: ['Sparkline'] }], []])
    expect(kit.blocks.Sparkline).toMatchObject({ group: 'Charts', props: { values: { accepts: ['string', 'list'] } } })
  })
})
