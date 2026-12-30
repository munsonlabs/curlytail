import { describe, expect, it } from 'vite-plus/test'
import { kitManifest } from '@curlytail/core/editing'
import { exampleKit } from 'example-kit'
import { withClips } from 'example-kit/clips'
import { withStoryPage } from 'example-kit/story-page'

const written = (kit: typeof exampleKit) => `${JSON.stringify(kitManifest(kit), null, 2)}\n`

// A change to what the kit can draw shows in a diff, for its review, beside the change that made it.
describe('what the kit can draw, written down', () => {
  it('is the app’s kit', async () => {
    await expect(written(exampleKit)).toMatchFileSnapshot('../src/supports/current.json')
  })

  it('is the story page’s kit', async () => {
    await expect(written(withStoryPage(exampleKit))).toMatchFileSnapshot('../src/supports/story-page.json')
  })

  it('is the clips’ kit', async () => {
    await expect(written(withClips(exampleKit))).toMatchFileSnapshot('../src/supports/clips.json')
  })
})
