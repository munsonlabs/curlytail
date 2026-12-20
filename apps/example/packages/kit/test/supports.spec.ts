import { describe, expect, it } from 'vite-plus/test'
import { kitManifest } from '@curlytail/core/editing'
import { exampleKit } from 'example-kit'
import { withStoryPage } from 'example-kit/story-page'

const written = (kit: typeof exampleKit) => `${JSON.stringify(kitManifest(kit), null, 2)}\n`

// A change to what the kit can draw shows in a diff, for its review, beside the change that made it.
describe('what the kit can draw, written down', () => {
  it('is the feed’s kit', async () => {
    await expect(written(exampleKit)).toMatchFileSnapshot('../src/supports/current.json')
  })

  it('is the story page’s kit', async () => {
    await expect(written(withStoryPage(exampleKit))).toMatchFileSnapshot('../src/supports/story-page.json')
  })
})
