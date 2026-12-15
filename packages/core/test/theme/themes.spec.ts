import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { Widget, createKit, darkTheme, defineTheme, lightTheme } from '@curlytail/core'
import type { Definition, Kit, Theme, Token } from '@curlytail/core'
import { validateDefinition, withVars } from '@curlytail/core/editing'
import { kitTokens } from '../../src/theme/tokens'

const hello: Definition = { version: 2, id: 'hello', root: { id: 'greeting', type: 'Text', props: { text: 'Hello' } } }

const harbour = defineTheme({ id: 'harbour', label: 'Harbour', values: { accent: '#0f766e', gap: 'var(--w-space-4)' } })

function drawRoot(kit: Kit, { definition = hello, theme }: { definition?: Definition; theme?: string } = {}) {
  const root = mount(Widget, { props: { kit, definition, theme } }).get('.w-root')
  return { root, variable: (name: string) => (root.element as HTMLElement).style.getPropertyValue(`--w-${name}`) }
}

describe('a theme', () => {
  it('is checked as it’s defined, and given back as it is', () => {
    expect(harbour).toEqual({ id: 'harbour', label: 'Harbour', values: { accent: '#0f766e', gap: 'var(--w-space-4)' } })
    expect(() => defineTheme({ values: {} } as unknown as Theme)).toThrow('[curlytail] a theme needs an id')
    expect(() => defineTheme({ id: 'loud', values: { accent: 4 } } as unknown as Theme)).toThrow('[curlytail] a theme "loud" needs values')
    expect(() => defineTheme({ id: 'dusk', scheme: 'dusk', values: {} } as unknown as Theme)).toThrow('scheme of "light" or "dark"')
  })

  it('comes built in as light, which names dark as its partner, and dark, which sets the colours', () => {
    expect(lightTheme).toMatchObject({ id: 'light', dark: 'dark', values: {} })
    expect(darkTheme).toMatchObject({ id: 'dark', scheme: 'dark' })
    expect(Object.keys(darkTheme.values)).toEqual(expect.arrayContaining(['bg', 'surface', 'text', 'muted', 'accent', 'border']))
  })
})

describe('a kit’s themes', () => {
  it('are light alone when it names none, else those it names, the first its default', () => {
    expect(createKit().themes).toEqual([lightTheme])
    expect(createKit({ themes: [harbour, darkTheme] }).themes).toEqual([harbour, darkTheme])
  })

  it('are checked, and their ids are their own', () => {
    expect(() => createKit({ themes: [{ id: '', values: {} }] })).toThrow('[curlytail] a theme needs an id')
    expect(() => createKit({ themes: [harbour, harbour] })).toThrow('[curlytail] two themes share the id "harbour"')
  })
})

describe('a kit’s own tokens', () => {
  const banner: Token = { name: 'banner-bg', default: '#172a3a', description: 'Behind a banner' }

  it('are new names, each with a default, read after Curlytail’s', () => {
    const kit = createKit({ tokens: [banner] })
    expect(kit.tokens).toEqual([banner])
    expect(kitTokens(kit).at(-1)).toEqual(banner)
    expect(kitTokens(kit).find((token) => token.name === 'accent')).toMatchObject({ default: '#c2410c' })
  })

  it('refuse one of Curlytail’s names, one taken twice, a name that isn’t lowercase and dashes, and one with no default', () => {
    expect(() => createKit({ tokens: [{ name: 'accent', default: 'red' }] })).toThrow('[curlytail] "accent" is a built-in token: set it in a theme')
    expect(() => createKit({ tokens: [banner, banner] })).toThrow('[curlytail] two tokens share the name "banner-bg"')
    expect(() => createKit({ tokens: [{ name: 'Banner', default: 'red' }] })).toThrow(
      "[curlytail] a token's name is lowercase letters, digits and dashes",
    )
    expect(() => createKit({ tokens: [{ name: 'banner' } as Token] })).toThrow('[curlytail] token "banner" needs a default')
  })

  it('are set on a widget’s root at their default, under the theme', () => {
    const plain = drawRoot(createKit({ tokens: [banner] }))
    expect(plain.variable('banner-bg')).toBe('#172a3a')
    const themed = drawRoot(createKit({ tokens: [banner], themes: [defineTheme({ id: 'night', values: { 'banner-bg': '#000000' } })] }))
    expect(themed.variable('banner-bg')).toBe('#000000')
  })
})

describe('a widget’s look', () => {
  const kit = createKit({ themes: [lightTheme, harbour] })

  it('is its kit’s first theme, or the one it names, set on its root, which says which', () => {
    const first = drawRoot(kit)
    expect([first.root.attributes('data-theme'), first.variable('accent')]).toEqual(['light', ''])
    const named = drawRoot(kit, { theme: 'harbour' })
    expect([named.root.attributes('data-theme'), named.variable('accent'), named.variable('gap')]).toEqual(['harbour', '#0f766e', 'var(--w-space-4)'])
    expect(drawRoot(kit, { theme: 'nowhere' }).root.attributes('data-theme')).toBe('light')
  })

  it('takes the widget’s own vars over the theme’s, so it can say its gap is a step of the scale without knowing its numbers', () => {
    const definition = { ...hello, vars: { gap: 'var(--w-space-3)', '--w-card-radius': '4px' } }
    const { variable } = drawRoot(kit, { definition, theme: 'harbour' })
    expect([variable('gap'), variable('card-radius'), variable('accent')]).toEqual(['var(--w-space-3)', '4px', '#0f766e'])
  })

  it('takes only vars that are token values by name, or says so', () => {
    expect(validateDefinition(kit, { ...hello, vars: { gap: 'var(--w-space-3)' } })).toEqual([])
    expect(validateDefinition(kit, { ...hello, vars: { gap: 12 } } as unknown as Definition)).toEqual([
      { message: '"vars" is an object of token values, by name: { "accent": "#0f766e" }' },
    ])
  })
})

describe('vars that would load something', () => {
  const kit = createKit()
  const tracker = 'url(https://example.com/pixel.gif)'
  const escaped = 'u\\rl(https://example.com/pixel.gif)'

  it('are left out of a widget’s and a variant’s vars, the rest drawn', () => {
    const definition = { ...hello, vars: { 'card-bg': tracker, accent: 'teal' }, variants: [{ id: 'loud', vars: { 'card-radius': escaped } }] }
    const root = mount(Widget, { props: { kit, definition, variant: 'loud' } }).get('.w-root').element as HTMLElement
    expect(root.style.getPropertyValue('--w-accent')).toBe('teal')
    expect(root.style.getPropertyValue('--w-card-bg')).toBe('')
    expect(root.style.getPropertyValue('--w-card-radius')).toBe('')
  })

  it('are left out of a library’s vars', () => {
    const library = withVars(kit, { 'card-bg': tracker, radius: '4px' })
    expect(drawRoot(library).variable('card-bg')).toBe('')
    expect(drawRoot(library).variable('radius')).toBe('4px')
  })

  it('are named by validation, a widget’s and a variant’s', () => {
    const definition = { ...hello, vars: { 'card-bg': tracker, accent: '' }, variants: [{ id: 'loud', vars: { radius: escaped } }] }
    expect(validateDefinition(kit, definition)).toEqual([
      { message: 'Var "card-bg" would load something, so it\'s left out: no url(), image-set(), expression() or backslash' },
      { variant: 'loud', message: 'Var "radius" would load something, so it\'s left out: no url(), image-set(), expression() or backslash' },
    ])
  })
})

describe('withVars', () => {
  const kit = createKit({ themes: [lightTheme, darkTheme] })

  it('puts a library’s values over every theme of a kit, under a widget’s own', () => {
    const library = withVars(kit, { accent: 'teal', '--w-radius': '4px' })
    expect(library.themes.map((theme) => theme.values['--w-accent'])).toEqual(['teal', 'teal'])
    expect(library.themes[1]!.values['--w-bg']).toBe(darkTheme.values.bg)
    expect(drawRoot(library).variable('radius')).toBe('4px')
    expect(drawRoot(library, { definition: { ...hello, vars: { accent: 'crimson' } } }).variable('accent')).toBe('crimson')
  })

  it('gives the kit back when there are none, the same kit for the same vars, and never changes the kit it’s given', () => {
    expect(withVars(kit, {})).toBe(kit)
    expect(withVars(kit, undefined)).toBe(kit)
    const vars = { accent: 'teal' }
    expect(withVars(kit, vars)).toBe(withVars(kit, vars))
    expect(kit.themes[0]!.values).toEqual({})
  })
})
