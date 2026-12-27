import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import type { Definition } from '@curlytail/core'
import { FIRST_PAGE, mountStudio, serve } from './studioApp'

let unmount: (() => void) | undefined
afterEach(async () => {
  unmount?.()
  vi.unstubAllGlobals()
  await page.viewport(1280, 900)
})

const titleOf = (drafts: Definition[]) => drafts[0]!.root.children![0]!.props!.text
const louder = () => ({ edits: [{ op: 'set', node: 'title', path: 'props.text', value: 'HARBOUR REOPENS' }], note: 'Made the title louder.' })

async function ask(text: string) {
  await page.getByRole('button', { name: 'Ask AI' }).click()
  await page.getByRole('textbox', { name: 'Prompt' }).fill(text)
  await page.getByRole('button', { name: /^Generate/ }).click()
}

describe('the AI in the editor, in a browser', () => {
  it('asks to change the open widget and applies the answer the kit passes, one step to undo', async () => {
    const news = serve({ '/api/change': louder })
    unmount = mountStudio('/edit/news/card')
    await ask('A louder title')
    await expect.element(page.getByText('Made the title louder.')).toBeVisible()
    await expect.element(page.getByText('1 changed.')).toBeVisible()
    await expect.poll(() => titleOf(news.drafts)).toBe('HARBOUR REOPENS')
    await page.getByRole('button', { name: 'Keep' }).click()
    await expect.element(page.getByText('Kept')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await page.getByRole('button', { name: 'Undo', exact: true }).click()
    await expect.poll(() => titleOf(news.drafts)).toBe('Harbour reopens')
  })

  it('flips a change waiting to before and after, marks what it changed, and holds edits till it’s kept or discarded', async () => {
    const news = serve({ '/api/change': louder })
    unmount = mountStudio('/edit/news/card')
    await ask('A louder title')
    await expect.element(page.getByText('Made the title louder.')).toBeVisible()
    const marks = () => document.querySelectorAll('.ai-prompt-marked .selection-frame').length
    await expect.poll(marks).toBe(1)
    await page.getByRole('radio', { name: 'Before' }).click()
    await expect.poll(() => titleOf(news.drafts)).toBe('Harbour reopens')
    await expect.poll(marks).toBe(0)
    await page.getByRole('radio', { name: 'After' }).click()
    await expect.poll(() => titleOf(news.drafts)).toBe('HARBOUR REOPENS')
    await expect.element(page.getByText('Keep or discard what’s waiting below to ask again.')).toBeVisible()
    await page.getByRole('button', { name: 'Undo', exact: true }).click()
    await expect.element(page.getByText('Keep or discard it first: your edits wait till you do.')).toBeVisible()
    expect(titleOf(news.drafts)).toBe('HARBOUR REOPENS')
    await page.getByRole('button', { name: 'Discard' }).click()
    await expect.poll(() => titleOf(news.drafts)).toBe('Harbour reopens')
    await expect.poll(marks).toBe(0)
  })

  it('says why an answer the kit refused three times failed, and applies none of it', async () => {
    const generate = vi.fn((_body: Record<string, unknown>) => ({
      edits: [{ op: 'set', node: 'nowhere', path: 'props.text', value: 'x' }],
      note: 'Done.',
    }))
    const news = serve({ '/api/change': generate })
    unmount = mountStudio('/edit/news/card')
    await ask('A louder title')
    await expect.element(page.getByText(/^Gave up after 3 tries:/)).toBeVisible()
    expect(generate).toHaveBeenCalledTimes(3)
    expect(generate.mock.calls[1]![0]).toMatchObject({ attempt: { problems: ['Edit 1 (set): no node "nowhere"'] } })
    expect(titleOf(news.drafts)).toBe('Harbour reopens')
    // Given back, to change and send again.
    await expect.element(page.getByRole('textbox', { name: 'Prompt' })).toHaveValue('A louder title')
  })

  it('makes a quick command without any AI, and with none connected offers connecting one in Settings', async () => {
    const news = serve()
    unmount = mountStudio('/edit/news/card')
    await page.getByRole('button', { name: 'Ask AI' }).click()
    await expect.element(page.getByText('No AI is connected: quick commands work, anything else needs one.')).toBeVisible()
    await page.getByRole('textbox', { name: 'Prompt' }).fill('accent #b91c1c')
    await page.getByRole('button', { name: /^Generate/ }).click()
    await expect.element(page.getByText('Done, without asking the AI.')).toBeVisible()
    await expect.poll(() => news.drafts[0]!.vars).toEqual({ '--w-accent': '#b91c1c' })
    await page.getByRole('button', { name: 'Connect one in Settings' }).click()
    await expect.element(page.getByRole('textbox', { name: 'Token' })).toBeVisible()
    await expect.element(page.getByText('Its server runs no AI: connect one on your machine.')).toBeVisible()
  })

  it('opens with ⌘J ready to type, and closes with Escape', async () => {
    serve({ '/api/change': louder })
    unmount = mountStudio('/edit/news/card')
    // The widget drawn, so the bars round it stay where they are while the pointer rests on Ask AI.
    await expect.element(page.getByText('Harbour reopens').first(), { timeout: FIRST_PAGE }).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Ask AI' })).toBeVisible()
    await userEvent.hover(page.getByRole('button', { name: 'Ask AI' }))
    await expect.element(page.getByRole('tooltip', { name: /Ask for a change to this widget, or for new ones/ })).toBeVisible()
    await userEvent.keyboard('{ControlOrMeta>}j{/ControlOrMeta}')
    await expect.element(page.getByRole('textbox', { name: 'Prompt' })).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('textbox', { name: 'Prompt' })).not.toBeInTheDocument()
  })

  it('draws the widget below the prompt and its thread, so its frame and label aren’t covered', async () => {
    await page.viewport(1280, 720)
    serve({ '/api/change': louder })
    unmount = mountStudio('/edit/news/card')
    await expect.element(page.getByText('Harbour reopens').first(), { timeout: FIRST_PAGE }).toBeVisible()
    await ask('A louder title')
    await expect.element(page.getByText('Made the title louder.')).toBeVisible()
    const frame = () => document.querySelector('[data-frame-focused]')!.getBoundingClientRect().top
    const prompt = () => document.querySelector('.prompt-bar')!.getBoundingClientRect().bottom
    await expect.poll(() => frame() - prompt()).toBeGreaterThanOrEqual(0)
  })

  it('matches a website’s look from the theme answer, onto the library’s theme, its fonts kept with it, and discards it', async () => {
    const font = { name: 'Serif 400 normal.woff2', family: 'Serif', weight: '400', style: 'normal', data: 'AAAA' }
    const theme = vi.fn((_body: Record<string, unknown>) => ({
      vars: { '--w-accent': '#0a7d55', '--w-font': 'Serif, serif' },
      note: 'Its green and its serif.',
      fonts: [font],
    }))
    const news = serve({ '/api/theme': theme })
    unmount = mountStudio('/edit/news/card')
    await page.getByRole('button', { name: 'Theme', exact: true }).click()
    await page.getByRole('textbox', { name: 'Website to match' }).fill('example.com')
    await page.getByRole('button', { name: 'Generate' }).click()
    await expect.element(page.getByText('Its green and its serif.')).toBeVisible()
    await expect.element(page.getByText('2 tokens set. Copied its font file.')).toBeVisible()
    expect(theme.mock.calls[0]![0]).toMatchObject({
      url: 'https://example.com',
      tokens: expect.arrayContaining([{ name: '--w-accent', description: 'Buttons and links' }]),
    })
    await expect.poll(() => news.vars).toEqual({ '--w-accent': '#0a7d55', '--w-font': 'Serif, serif' })
    expect(news.fonts).toEqual([font])
    await page.getByRole('button', { name: 'Discard' }).click()
    await expect.poll(() => news.vars).toEqual({})
  })

  it('asks for new widgets from the open one’s prompt, added with their samples and opened, and discarded all at once', async () => {
    const quote: Definition = {
      version: 2,
      id: 'quote',
      name: 'Quote',
      match: [{ path: 'type', op: 'equals', value: 'quote' }],
      root: { id: 'root', type: 'Text', props: { text: 'Words matter' } },
    }
    const widgets = vi.fn((_body: Record<string, unknown>) => ({ widgets: [quote], samples: [{ id: 'q1', type: 'quote' }], note: 'A quote card.' }))
    const news = serve({ '/api/change': louder, '/api/widgets': widgets })
    unmount = mountStudio('/edit/news/card')
    await page.getByRole('button', { name: 'Ask AI' }).click()
    await page.getByRole('button', { name: 'Make new widgets' }).click()
    await expect.element(page.getByRole('button', { name: 'Make new widgets' })).toHaveAttribute('aria-pressed', 'true')
    await page.getByRole('textbox', { name: 'Prompt' }).fill('A quote card')
    await page.getByRole('button', { name: /^Generate/ }).click()
    await expect.element(page.getByText('1 widget added (Quote), 1 sample to preview them with.')).toBeVisible()
    expect(widgets.mock.calls[0]![0]).toMatchObject({ prompt: 'A quote card', reference: { id: 'card' }, library: [{ id: 'card' }] })
    await expect.poll(() => news.drafts.map((widget) => widget.id)).toEqual(['card', 'quote'])
    await expect.element(page.getByText('Words matter').first()).toBeVisible()
    await page.getByRole('button', { name: 'Discard' }).click()
    await expect.poll(() => news.drafts.map((widget) => widget.id)).toEqual(['card'])
  })
})
