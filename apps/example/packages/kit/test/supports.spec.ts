import { describe, expect, it } from 'vite-plus/test'
import { kitManifest } from '@curlytail/core/editing'
import { exampleKit } from 'example-kit'
import example from 'example-kit/studio'

// A webview's kit as the studio edits it: the app's, and what the webview adds.
const kitOf = (id: string) => example.webviews!.find((webview) => webview.id === id)!.kit
const written = (kit: typeof exampleKit) => `${JSON.stringify(kitManifest(kit), null, 2)}\n`

// A change to what the kit can draw shows in a diff, for its review, beside the change that made it.
describe('what the kit can draw, written down', () => {
  it('is the app’s kit', async () => {
    await expect(written(exampleKit)).toMatchFileSnapshot('../src/supports/current.json')
  })

  it('is the story page’s kit', async () => {
    await expect(written(kitOf('story-page'))).toMatchFileSnapshot('../src/supports/story-page.json')
  })

  it('is the clips’ kit', async () => {
    await expect(written(kitOf('clips'))).toMatchFileSnapshot('../src/supports/clips.json')
  })
})
