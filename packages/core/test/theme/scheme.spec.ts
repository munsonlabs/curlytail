import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { nextTick } from 'vue'
import { Widget, createKit, darkTheme, defineTheme, lightDark, lightTheme } from '@curlytail/core'
import type { Definition, Kit, SchemePreference } from '@curlytail/core'
import { validateDefinition } from '@curlytail/core/editing'
import { resolveScheme, themeForScheme } from '../../src/theme/scheme'

const hello: Definition = { version: 2, id: 'hello', root: { id: 'greeting', type: 'Text', props: { text: 'Hello' } } }

const harbour = defineTheme({ id: 'harbour', label: 'Harbour', dark: 'harbour-night', values: { accent: '#0f766e' } })
const harbourNight = defineTheme({ id: 'harbour-night', label: 'Harbour night', values: { accent: '#2dd4bf', bg: '#0b1620' } })
const plain = defineTheme({ id: 'plain', label: 'Plain', values: {} })

// A device whose scheme a test can flip, counting who listens to it.
let deviceDark = false
const listeners = new Set<() => void>()
beforeEach(() => {
  deviceDark = false
  vi.stubGlobal('matchMedia', (query: string) => ({
    get matches() {
      return query === '(prefers-color-scheme: dark)' && deviceDark
    },
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  }))
})
enableAutoUnmount(afterEach)
afterEach(() => vi.unstubAllGlobals())

const validateVars = (kit: Kit, vars: unknown) => validateDefinition(kit, { ...hello, variants: [{ id: 'loud', vars }] } as unknown as Definition)

function flipDevice(dark: boolean) {
  deviceDark = dark
  listeners.forEach((listener) => listener())
  return nextTick()
}

function drawRoot(
  kit: Kit,
  { definition = hello, theme, scheme, variant }: { definition?: Definition; theme?: string; scheme?: SchemePreference; variant?: string } = {},
) {
  const wrapper = mount(Widget, { props: { kit, definition, theme, scheme, variant } })
  const root = () => wrapper.get('.w-root')
  const style = (name: string) => (root().element as HTMLElement).style.getPropertyValue(name)
  return { wrapper, root, style, variable: (name: string) => style(`--w-${name}`) }
}

describe('a widget’s scheme', () => {
  const kit = createKit({ themes: [harbour, harbourNight] })

  it('follows the device by default, as it changes', async () => {
    deviceDark = true
    const { root, variable } = drawRoot(kit)
    expect([root().attributes('data-scheme'), root().attributes('data-theme'), variable('accent')]).toEqual(['dark', 'harbour-night', '#2dd4bf'])
    await flipDevice(false)
    expect([root().attributes('data-scheme'), root().attributes('data-theme'), variable('accent')]).toEqual(['light', 'harbour', '#0f766e'])
  })

  it('is forced light or dark by its scheme prop, for it alone', () => {
    deviceDark = true
    const light = drawRoot(kit, { scheme: 'light' })
    const auto = drawRoot(kit)
    expect([light.root().attributes('data-scheme'), auto.root().attributes('data-scheme')]).toEqual(['light', 'dark'])
    expect(drawRoot(kit, { scheme: 'dark' }).variable('bg')).toBe('#0b1620')
  })

  it('is set on its root as color-scheme, so a light-dark() value inside picks its half by the widget, not the page', () => {
    expect(drawRoot(kit, { scheme: 'dark' }).style('color-scheme')).toBe('dark')
    expect(drawRoot(kit, { scheme: 'light' }).style('color-scheme')).toBe('light')
    expect(lightDark('#ffffff', '#18181b')).toBe('light-dark(#ffffff, #18181b)')
  })

  it('is listened for through one media query however many widgets are drawn, until the last unmounts', () => {
    const widgets = Array.from({ length: 100 }, () => drawRoot(kit).wrapper)
    expect(listeners.size).toBe(1)
    widgets.slice(1).forEach((widget) => widget.unmount())
    expect(listeners.size).toBe(1)
    widgets[0]!.unmount()
    expect(listeners.size).toBe(0)
  })
})

describe('themeForScheme', () => {
  it('is the theme asked for when its scheme fits, else its partner, found from either side', () => {
    const kit = createKit({ themes: [harbour, harbourNight, plain, darkTheme] })
    expect(themeForScheme(kit, 'harbour', 'light').id).toBe('harbour')
    expect(themeForScheme(kit, 'harbour', 'dark').id).toBe('harbour-night')
    expect(themeForScheme(kit, 'harbour-night', 'light').id).toBe('harbour')
  })

  it('keeps a theme asked for that has no partner, and finds one of the scheme only for the kit’s default', () => {
    expect(themeForScheme(createKit({ themes: [plain, darkTheme] }), 'plain', 'dark').id).toBe('plain')
    expect(themeForScheme(createKit({ themes: [plain, darkTheme] }), undefined, 'dark').id).toBe('dark')
    expect(themeForScheme(createKit({ themes: [lightTheme, darkTheme] }), undefined, 'dark').id).toBe('dark')
    expect(themeForScheme(createKit({ themes: [lightTheme, darkTheme] }), 'dark', 'light').id).toBe('light')
  })
})

describe('resolveScheme', () => {
  it('is the scheme asked for, or the device’s for auto', () => {
    expect(resolveScheme('light', 'dark')).toBe('light')
    expect(resolveScheme('auto', 'dark')).toBe('dark')
    expect(resolveScheme(undefined, 'light')).toBe('light')
  })
})

describe('the values on a widget’s root', () => {
  it('stack the kit’s token defaults, then its theme’s, then the definition’s vars, then the variant’s, last winning', () => {
    const kit = createKit({
      tokens: ['one', 'two', 'three', 'four'].map((name) => ({ name, default: 'kit' })),
      themes: [defineTheme({ id: 'brand', values: { two: 'theme', three: 'theme', four: 'theme' } })],
    })
    const definition = { ...hello, vars: { three: 'widget', four: 'widget' }, variants: [{ id: 'loud', vars: { four: 'variant' } }] }
    const values = (variant?: string) => ['one', 'two', 'three', 'four'].map(drawRoot(kit, { definition, variant }).variable)
    expect(values('loud')).toEqual(['kit', 'theme', 'widget', 'variant'])
    expect(values('base')).toEqual(['kit', 'theme', 'widget', 'widget'])
  })

  it('take a variant’s vars only as token values by name, or say so', () => {
    const kit = createKit()
    expect(validateVars(kit, { accent: '#be123c' })).toEqual([])
    expect(validateVars(kit, ['#be123c'])).toEqual([
      { variant: 'loud', message: '"vars" is an object of token values, by name: { "accent": "#0f766e" }' },
    ])
  })
})
