import { beforeEach, describe, expect, it, vi } from 'vite-plus/test'

interface Toast {
  title?: string
  description?: string
  color?: string
  actions?: { label: string; onClick: () => void }[]
}

const toasts: Toast[] = []
vi.mock('@/composables/useToaster', () => ({ useToaster: () => ({ add: (toast: Toast) => toasts.push(toast) }) }))
const { useCopy, useNotify } = await import('@/composables/useNotify')

beforeEach(() => (toasts.length = 0))

describe('useNotify', () => {
  it('toasts what was done, and what went wrong with its message', () => {
    const notify = useNotify()
    notify('Saved')
    notify.failing('Not saved')(new Error('The server said no'))
    expect(toasts.map(({ title, description, color }) => ({ title, description, color }))).toEqual([
      { title: 'Saved', description: undefined, color: 'neutral' },
      { title: 'Not saved', description: 'The server said no', color: 'error' },
    ])
  })
})

describe('notify.undoable', () => {
  it('says it’s done with an Undo button that runs undo', () => {
    const undo = vi.fn()
    useNotify().undoable('Deleted Home', undo, { description: 'Kept for 30 days.' })
    expect(toasts[0]).toMatchObject({ title: 'Deleted Home', description: 'Kept for 30 days.', actions: [{ label: 'Undo' }] })
    toasts[0].actions![0].onClick()
    expect(undo).toHaveBeenCalledOnce()
  })
})

describe('useCopy', () => {
  it('copies and says so, and says when the browser won’t', async () => {
    const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('Not allowed'))
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    const copy = useCopy()
    expect(await copy('{ }')).toBe(true)
    expect(await copy('{ }')).toBe(false)
    expect(toasts.map((toast) => toast.title)).toEqual(['Copied', 'Couldn’t copy'])
    vi.unstubAllGlobals()
  })

  it('says what was copied under its title, when it’s told', async () => {
    vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } })
    await useCopy()('https://example.com', 'Copied the address', { description: 'https://example.com' })
    expect(toasts[0]).toMatchObject({ title: 'Copied the address', description: 'https://example.com' })
    vi.unstubAllGlobals()
  })
})
