import { describe, expect, it, vi } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import { iconLibraryFor, withIcons } from '@curlytail/core/icon'

const svg = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/></svg>'
const plain = createKit()
// The set a kit takes from a library's, none where it's the kit as it was.
function iconSetOf(value: unknown) {
  const themed = withIcons(plain, value)
  return themed === plain ? undefined : themed.icons
}

describe('an icon set', () => {
  it('keeps a base, its own SVGs and a map of names, dropping what isn’t one', () => {
    expect(iconSetOf({ base: 'tabler', custom: { logo: svg, empty: ' ', odd: 3 }, map: { bookmark: 'bookmark-simple', bad: 3 } })).toEqual({
      base: 'tabler',
      custom: { logo: svg },
      map: { bookmark: 'bookmark-simple' },
    })
    for (const value of [undefined, null, [], 'lucide', {}, { base: '' }, { custom: { x: '' } }]) expect(iconSetOf(value)).toBeUndefined()
  })

  it('takes an address with {name} in it as its base, never another scheme', () => {
    expect(iconSetOf({ base: 'https://icons.example.com/{name}.svg' })).toEqual({ base: 'https://icons.example.com/{name}.svg' })
    for (const base of ['javascript:alert(1)//{name}', 'ftp://icons.example.com/{name}.svg', 'https://icons.example.com/icon.svg'])
      expect(iconSetOf({ base })).toBeUndefined()
  })
})

describe('a kit’s icons', () => {
  it('name the set its widgets draw from, a library’s going over it, the same kit for the same set', () => {
    const kit = createKit({ icons: { base: 'lucide' } })
    const icons = { base: 'tabler' }
    expect(kit.icons).toEqual({ base: 'lucide' })
    expect(withIcons(kit, icons).icons).toEqual({ base: 'tabler' })
    expect(withIcons(kit, icons)).toBe(withIcons(kit, icons))
    expect(withIcons(kit, undefined)).toBe(kit)
  })

  it('are read once for a kit, however many icons draw from them, each set its own library', () => {
    const kit = createKit({ icons: { base: 'lucide', custom: { mark: '<svg viewBox="0 0 24 24"></svg>' } } })
    const read = vi.spyOn(JSON, 'stringify')
    const names = Array.from({ length: 50 }, () => iconLibraryFor(kit))
    expect(new Set(names).size).toBe(1)
    expect(iconLibraryFor(kit, 'tabler')).not.toBe(names[0])
    expect(read).toHaveBeenCalledTimes(2)
    read.mockRestore()
  })

  it('are refused in a sentence when a programmer gets them wrong', () => {
    expect(() => createKit({ icons: { base: 'not a set!' } })).toThrow('[curlytail] icons is a set')
    expect(() => createKit({ iconSets: { brand: {} as never } })).toThrow('[curlytail] icon set "brand" needs a url(name)')
    expect(createKit({ iconSets: { brand: { url: (name) => name } } }).iconSets.brand!.label).toBe('brand')
  })
})
