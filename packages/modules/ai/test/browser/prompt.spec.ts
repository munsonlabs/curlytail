import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import type { Definition } from '@curlytail/core'
import { FIRST_PAGE, mountStudio, serve } from './studioApp'

// A panel opened, or closed, from the Panels menu under the canvas, as a person does.
const togglePanel = async (label: string) => {
  await page.getByRole('button', { name: 'Panels', exact: true }).click()
  const item = () =>
    [...document.querySelectorAll('[role="menuitemcheckbox"], [role="menuitemradio"]')].find(
      (row) => row.querySelector('[data-slot="itemLabel"]')?.textContent?.trim() === label,
    )
  await expect.poll(item).toBeTruthy()
  await page.elementLocator(item()!).click()
  await userEvent.keyboard('{Escape}')
}

let unmount: (() => void) | undefined
afterEach(async () => {
  unmount?.()
  vi.unstubAllGlobals()
  await page.viewport(1280, 900)
})

const titleOf = (drafts: Definition[]) => drafts[0]!.root.children![0]!.props!.text
const louder = () => ({ edits: [{ op: 'set', node: 'title', path: 'props.text', value: 'HARBOUR REOPENS' }], note: 'Made the title louder.' })

// An answer held back until the test lets it go.
function heldBack(answer: unknown) {
  let letGo = () => {}
  const held = new Promise((resolve) => (letGo = () => resolve(answer)))
  return { answer: () => held, letGo: () => letGo() }
}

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
    await expect.element(page.getByText('1 changed (title).')).toBeVisible()
    await expect.poll(() => titleOf(news.drafts)).toBe('HARBOUR REOPENS')
    await page.getByRole('button', { name: 'Keep' }).click()
    await expect.element(page.getByText('Kept')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await page.getByRole('button', { name: 'Undo', exact: true }).click()
    await expect.poll(() => titleOf(news.drafts)).toBe('Harbour reopens')
  })

  it('flips a change waiting to before and after with nothing saved, marks what it changed, and holds edits till it’s kept or discarded', async () => {
    const news = serve({ '/api/change': louder })
    unmount = mountStudio('/edit/news/card')
    await ask('A louder title')
    await expect.element(page.getByText('Made the title louder.')).toBeVisible()
    const marks = () => document.querySelectorAll('.ai-prompt-marked .selection-frame').length
    await expect.poll(marks).toBe(1)
    await expect.poll(() => titleOf(news.drafts)).toBe('HARBOUR REOPENS')
    await page.getByRole('radio', { name: 'Before' }).click()
    await expect.element(page.getByText('Harbour reopens').first()).toBeVisible()
    await expect.poll(marks).toBe(0)
    await page.getByRole('radio', { name: 'After' }).click()
    await expect.element(page.getByText('HARBOUR REOPENS').first()).toBeVisible()
    await expect.element(page.getByText('Keep or discard what’s waiting below to ask again.')).toBeVisible()
    await page.getByRole('button', { name: 'Undo', exact: true }).click()
    await expect.element(page.getByText('Keep or discard it first: your edits wait till you do.')).toBeVisible()
    expect(titleOf(news.drafts)).toBe('HARBOUR REOPENS')
    await page.getByRole('button', { name: 'Discard' }).click()
    await expect.poll(() => titleOf(news.drafts)).toBe('Harbour reopens')
    await expect.poll(marks).toBe(0)
  })

  it('follows up on a change in a click, built on what it made, the turn before sent with it, and Discard puts back both', async () => {
    const answers = [louder(), { edits: [{ op: 'set', node: 'title', path: 'props.lines', value: 1 }], note: 'One line.' }]
    const change = vi.fn((_body: Record<string, unknown>) => answers.shift())
    const news = serve({ '/api/change': change })
    unmount = mountStudio('/edit/news/card')
    await ask('A louder title')
    await expect.element(page.getByText('Made the title louder.')).toBeVisible()
    await page.getByRole('group', { name: 'Follow up' }).getByRole('button', { name: 'Bolder' }).click()
    await expect.element(page.getByText('One line.')).toBeVisible()
    await expect.element(page.getByText('Changed again below')).toBeVisible()
    expect(change.mock.calls[1]![0]).toMatchObject({
      prompt: expect.stringMatching(/^Make it bolder/),
      turnBefore: { prompt: 'A louder title', answer: 'Made the title louder. 1 changed (title).' },
    })
    await page.getByRole('button', { name: 'Discard' }).click()
    await expect.poll(() => [titleOf(news.drafts), news.drafts[0]!.root.children![0]!.props!.lines]).toEqual(['Harbour reopens', undefined])
  })

  it('takes a design pasted or dropped on the prompt as the paperclip does, shown till it’s removed or sent with the change', async () => {
    const change = vi.fn((_body: Record<string, unknown>) => louder())
    serve({ '/api/change': change })
    unmount = mountStudio('/edit/news/card')
    await page.getByRole('button', { name: 'Ask AI' }).click()
    const field = page.getByRole('textbox', { name: 'Prompt' })
    const design = () => {
      const transfer = new DataTransfer()
      transfer.items.add(new File([new Uint8Array([137, 80, 78, 71])], 'design.png', { type: 'image/png' }))
      return transfer
    }
    field.element().dispatchEvent(new DragEvent('drop', { dataTransfer: design(), bubbles: true, cancelable: true }))
    await expect.element(page.getByRole('img', { name: 'Attached design' })).toBeVisible()
    await page.getByRole('button', { name: 'Remove the attached design' }).click()
    await expect.element(page.getByRole('img', { name: 'Attached design' })).not.toBeInTheDocument()
    field.element().dispatchEvent(new ClipboardEvent('paste', { clipboardData: design(), bubbles: true, cancelable: true }))
    await expect.element(page.getByRole('img', { name: 'Attached design' })).toBeVisible()
    await field.fill('Like this')
    await page.getByRole('button', { name: /^Generate/ }).click()
    await expect.element(page.getByText('Made the title louder.')).toBeVisible()
    expect(change.mock.calls[0]![0]).toMatchObject({ kind: 'build', image: { mediaType: 'image/png', data: 'iVBORw==' } })
  })

  it('pulses where a change will land while it’s asked, the element picked or else the widget, till it’s answered', async () => {
    const held = heldBack(louder())
    serve({ '/api/change': held.answer })
    unmount = mountStudio('/edit/news/card')
    const working = () => [...document.querySelectorAll('.ai-prompt-working .selection-frame')]
    await ask('A louder title')
    await expect.poll(() => working().length).toBe(1)
    const widget = document.querySelector('[data-frame-focused] [data-node-id="root"]')!.getBoundingClientRect()
    expect(working()[0]!.getBoundingClientRect().height).toBe(widget.height)
    held.letGo()
    await expect.element(page.getByText('Made the title louder.')).toBeVisible()
    expect(working()).toHaveLength(0)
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

  it('draws the widget above the prompt and its thread, so its frame and label aren’t covered', async () => {
    await page.viewport(1280, 720)
    serve({ '/api/change': louder })
    unmount = mountStudio('/edit/news/card')
    await expect.element(page.getByText('Harbour reopens').first(), { timeout: FIRST_PAGE }).toBeVisible()
    await ask('A louder title')
    await expect.element(page.getByText('Made the title louder.')).toBeVisible()
    const frame = () => document.querySelector('[data-frame-focused]')!.getBoundingClientRect().bottom
    const prompt = () => document.querySelector('.prompt-bar')!.getBoundingClientRect().top
    await expect.poll(() => prompt() - frame()).toBeGreaterThanOrEqual(0)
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
    await togglePanel('Theme')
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

  it('asks for new widgets from the open one’s prompt, added with their samples, opened and marked in the list, and discarded all at once', async () => {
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
    await page.getByRole('button', { name: 'Widgets' }).click()
    await expect.element(page.getByRole('option', { name: /^Quote.*Not kept yet$/ })).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await page.getByRole('button', { name: 'Discard' }).click()
    await expect.poll(() => news.drafts.map((widget) => widget.id)).toEqual(['card'])
  })
})
