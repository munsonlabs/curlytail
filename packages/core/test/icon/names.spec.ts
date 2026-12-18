import { describe, expect, it, vi } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import { iconNames } from '@curlytail/core/editing'

const answering = (json: unknown, status = 200) => vi.fn(async () => new Response(JSON.stringify(json), { status }))

// A set's list is kept for the page once read, so each test here reads a set no test before it has.
describe("an icon set's names", () => {
  it("reads one of Curlytail's sets from the list it publishes, once", async () => {
    const lucide = answering({ play: ['video'], 'share-2': [] })
    expect(await iconNames('lucide', createKit(), lucide)).toEqual(['play', 'share-2'])
    expect(await iconNames('lucide', createKit(), lucide)).toEqual(['play', 'share-2'])
    expect(lucide).toHaveBeenCalledTimes(1)
    expect(lucide).toHaveBeenCalledWith(expect.stringContaining('lucide-static@0.469.0/tags.json'))
  })

  it("takes only the icons Tabler draws, its outline ones, and Phosphor's regular files", async () => {
    const tabler = answering({ x: { name: 'x', styles: { outline: {} } }, dot: { name: 'dot', styles: { filled: {} } } })
    expect(await iconNames('tabler', createKit(), tabler)).toEqual(['x'])
    const failing = answering({}, 500)
    await expect(iconNames('phosphor', createKit(), failing)).rejects.toThrow('answered 500')
    const phosphor = answering({ files: [{ name: '/assets/regular/bird.svg' }, { name: '/assets/bold/bird-bold.svg' }] })
    expect(await iconNames('phosphor', createKit(), phosphor)).toEqual(['bird'])
  })

  it("has none for a kit's own set, an address or no set", () => {
    const own = createKit({ iconSets: { lucide: { url: (name) => `https://example.com/${name}.svg` } } })
    expect(iconNames('lucide', own, answering({}))).toBeUndefined()
    expect(iconNames('https://example.com/{name}.svg', createKit(), answering({}))).toBeUndefined()
    expect(iconNames(undefined, createKit(), answering({}))).toBeUndefined()
  })
})
