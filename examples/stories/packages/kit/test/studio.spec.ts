import { describe, expect, it } from 'vite-plus/test'
import { homeLayout, samples, storiesKit, widgets } from 'stories-kit'
import app from 'stories-kit/studio'

describe('the kit’s studio entry', () => {
  it('is the app a studio edits its libraries with: its kit, samples, widgets and home layout', () => {
    expect(app).toMatchObject({ id: 'stories', name: 'Stories', kit: storiesKit, samples, widgets, layouts: [homeLayout] })
    expect(app.sampleKey!(samples[0])).toBe('rail-strike')
    expect(app.context).toMatchObject({ subscriber: false })
  })

  it('has one webview, the story page, with its own kit, widgets, layouts and parts', () => {
    expect(app.webviews!.map((webview) => [webview.id, Object.keys(webview.parts!)])).toEqual([
      ['story-page', ['header', 'body', 'aboveRelated', 'related', 'relatedCard']],
    ])
    expect(Object.keys(app.webviews![0]!.kit.sources)).toContain('page')
  })
})
