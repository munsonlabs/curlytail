import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { canTransition, morph, prefersReducedMotion, returnTo, spawnFrom } from '@/utils/motion'
import { fadePagesIn, transitionPages } from '@/utils/pageTransitions'
import type { PageRoute, PageRouter } from '@/types/page'

interface KeptAnimation {
  keyframes: Keyframe[]
  options: { duration: number }
  onfinish?: () => void
  oncancel?: () => void
}

afterEach(() => vi.unstubAllGlobals())

function prefers(reduce: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: reduce && query === '(prefers-reduced-motion: reduce)', media: query }))
}

function animated() {
  const element = document.createElement('div')
  element.append(document.createElement('span'))
  const animations: KeptAnimation[] = []
  // Only what pegboard's motion reads of an Animation: its keyframes, options and finishing.
  element.animate = vi.fn((keyframes: Keyframe[], options: { duration: number }) => {
    const animation: KeptAnimation = { keyframes, options, onfinish: undefined, oncancel: undefined }
    animations.push(animation)
    return animation
  }) as unknown as Element['animate']
  element.firstElementChild!.animate = element.animate
  return { element, animations, finish: () => animations.forEach((animation) => animation.onfinish?.()) }
}
const button = { left: 0, top: 0, width: 20, height: 20 } as DOMRect
const moves = (keyframes: Keyframe[]) => keyframes.some((frame) => frame.transform && frame.transform !== 'none')

describe('Motion, for a reader who wants it', () => {
  it('grows a panel out of its button and back into it', () => {
    prefers(false)
    const { element, animations, finish } = animated()
    const done = vi.fn()
    spawnFrom(element, button, done)
    expect(moves(animations[0].keyframes)).toBe(true)
    finish()
    expect(done).toHaveBeenCalledOnce()
    returnTo(element, button, done)
    expect(animations.some((animation) => moves(animation.keyframes))).toBe(true)
  })

  it('fades the next page in within its element, but not the first page or one that stays put', async () => {
    prefers(false)
    const { element, animations } = animated()
    const hooks: Parameters<PageRouter['afterEach']>[0][] = []
    fadePagesIn({ beforeResolve: () => {}, afterEach: (hook) => hooks.push(hook) }, () => element)
    await hooks[0]({ path: '/a', matched: [{}] }, { path: '/', matched: [] })
    await hooks[0]({ path: '/a', matched: [{}] }, { path: '/a', matched: [{}] })
    expect(animations).toEqual([])
    await hooks[0]({ path: '/b', matched: [{}] }, { path: '/a', matched: [{}] })
    expect(animations.map((animation) => animation.keyframes)).toEqual([[{ opacity: 0 }, { opacity: 1 }]])
  })
})

describe('Motion, for a reader who’s asked for less', () => {
  it('says so', () => {
    prefers(true)
    expect(prefersReducedMotion()).toBe(true)
    prefers(false)
    expect(prefersReducedMotion()).toBe(false)
  })

  it('fades a panel in and out where it is, moving nothing, and says when it’s done', () => {
    prefers(true)
    const { element, animations, finish } = animated()
    const done = vi.fn()
    spawnFrom(element, button, done)
    returnTo(element, button, done)
    expect(animations.map((animation) => animation.keyframes)).toEqual([
      [{ opacity: 0 }, { opacity: 1 }],
      [{ opacity: 1 }, { opacity: 0 }],
    ])
    expect(animations.every((animation) => animation.options.duration <= 150)).toBe(true)
    finish()
    expect(done).toHaveBeenCalledTimes(2)
  })

  it('morphs nothing: the change is made at once', async () => {
    prefers(true)
    const { element } = animated()
    element.setAttribute('data-morph', '')
    document.body.append(element)
    const change = vi.fn()
    await morph(change)
    expect(change).toHaveBeenCalled()
    expect(element.animate).not.toHaveBeenCalled()
    element.remove()
  })

  it('changes pages without a view transition', async () => {
    prefers(true)
    const startViewTransition = vi.fn()
    document.startViewTransition = startViewTransition
    expect(canTransition()).toBe(false)
    const guards: Parameters<PageRouter['beforeResolve']>[0][] = []
    transitionPages({ beforeResolve: (guard) => guards.push(guard), afterEach: () => {} })
    expect(guards[0]({ path: '/b' } as PageRoute, { path: '/a', matched: [{}] })).toBeUndefined()
    expect(startViewTransition).not.toHaveBeenCalled()
    delete (document as Partial<Document>).startViewTransition
  })

  it('changes pages within an element at once, fading nothing', async () => {
    prefers(true)
    const { element } = animated()
    const hooks: Parameters<PageRouter['afterEach']>[0][] = []
    fadePagesIn({ beforeResolve: () => {}, afterEach: (hook) => hooks.push(hook) }, () => element)
    await hooks[0]({ path: '/b', matched: [{}] }, { path: '/a', matched: [{}] })
    expect(element.animate).not.toHaveBeenCalled()
  })
})
