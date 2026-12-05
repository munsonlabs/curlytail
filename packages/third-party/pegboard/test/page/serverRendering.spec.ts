// @vitest-environment node
import { beforeAll, describe, expect, it } from 'vite-plus/test'
import { createSSRApp, h, type Component } from 'vue'
import { renderToString } from 'vue/server-renderer'
import BaseApp from '@/components/base/BaseApp/BaseApp.vue'

// Every demo, and every example a guide draws, as an app rendered on a server would draw it.
const DEMOS = import.meta.glob<Component>(['../../playground/demos/**/*.vue', '../../playground/guides/**/*.vue'], { import: 'default' })

/** What `part`, inside `BaseApp` given `props`, renders to on a server, and everything Vue warned of or caught on the way. */
async function renderInApp(part: Component, props: Record<string, unknown> = {}) {
  const problems: string[] = []
  const app = createSSRApp({ render: () => h(BaseApp, props, () => h(part)) })
  app.config.warnHandler = (message) => problems.push(message)
  app.config.errorHandler = (error) => problems.push(String(error))
  const html = await renderToString(app)
  return { html, problems }
}

describe('On a server', () => {
  // Loaded first, all at once: the first to load alone would take the whole library's time.
  beforeAll(() => Promise.all(Object.values(DEMOS).map((load) => load())), 120_000)

  it('has no window, so this runs as a server would', () => {
    expect(typeof window).toBe('undefined')
    expect(typeof document).toBe('undefined')
  })

  for (const path of Object.keys(DEMOS)) {
    const name = path.split('/').at(-1)!.replace('.vue', '')
    it(`renders ${name} inside BaseApp`, async () => {
      const { html, problems } = await renderInApp(await DEMOS[path]())
      expect(problems).toEqual([])
      expect(html).toContain('editor-app')
    })
  }

  it('gives BaseApp’s root the direction it’s given, and none until the page’s is read, when it isn’t', async () => {
    const Empty = { render: () => null }
    expect((await renderInApp(Empty, { dir: 'rtl' })).html).toContain('dir="rtl"')
    expect((await renderInApp(Empty)).html).not.toContain('dir=')
  })
})
