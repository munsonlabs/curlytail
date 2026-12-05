import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createKit, darkTheme, defineTheme, lightTheme, tokens, Widget } from '@curlytail/core'
import { resolveScheme, themeForScheme, tokenVars, withVars } from '@curlytail/core/editing'

const hello = { id: 'hello', root: { id: 't', type: 'Text', props: { text: 'Hello' } } }

/** The widget's root, drawn with `props`, and a reader of the CSS variables set on it. */
function drawRoot(props) {
  const root = mount(Widget, { props: { data: {}, scheme: 'light', ...props } }).get('.w-root')
  return { root, variable: (name) => root.element.style.getPropertyValue(`--w-${name}`) }
}

describe('milestone 9: tokens', () => {
  it("lists Curlytail's tokens, each with its default", () => {
    expect(tokens.find((token) => token.name === 'accent')).toMatchObject({ default: '#c2410c' })
    expect(tokens.find((token) => token.name === 'gap')).toMatchObject({ default: 'var(--w-space-2)' })
  })

  it('names each one as CSS does, --w- before it, and leaves a name that has its dashes already', () => {
    expect(tokenVars({ accent: 'red', '--brand': 'blue' })).toEqual({ '--w-accent': 'red', '--brand': 'blue' })
  })
})

describe('milestone 9: themes', () => {
  it('has a light theme, naming its dark partner, and a dark one', () => {
    expect(lightTheme).toMatchObject({ id: 'light', dark: 'dark', values: {} })
    expect(darkTheme).toMatchObject({ id: 'dark', scheme: 'dark' })
    expect(darkTheme.values.accent).toBeDefined()
  })

  it('gives a kit the light theme when it names none, and keeps those it names', () => {
    expect(createKit().themes).toEqual([lightTheme])
    expect(createKit({ themes: [darkTheme] }).themes).toEqual([darkTheme])
  })

  it("picks a theme's partner for the other scheme, and follows the device unless a scheme is asked for", () => {
    const kit = createKit({ themes: [lightTheme, darkTheme] })
    expect(themeForScheme(kit, undefined, 'dark').id).toBe('dark')
    expect(themeForScheme(kit, 'dark', 'light').id).toBe('light')
    expect(resolveScheme('auto', 'dark')).toBe('dark')
    expect(resolveScheme('light', 'dark')).toBe('light')
  })

  it('puts vars over every theme of a kit, and gives the kit back when there are none', () => {
    const kit = createKit({ themes: [lightTheme, darkTheme] })
    expect(withVars(kit, {})).toBe(kit)
    expect(withVars(kit, { accent: 'teal' }).themes.map((theme) => theme.values['--w-accent'])).toEqual(['teal', 'teal'])
  })
})

describe('milestone 9: a kit’s own tokens', () => {
  it('takes new names, each with a default, and refuses one of Curlytail’s', () => {
    expect(createKit({ tokens: [{ name: 'banner-bg', default: '#172a3a' }] }).tokens).toEqual([{ name: 'banner-bg', default: '#172a3a' }])
    expect(() => createKit({ tokens: [{ name: 'accent', default: 'red' }] })).toThrow('[curlytail] "accent" is a built-in token: set it in a theme')
    expect(() => createKit({ tokens: [{ name: 'Banner', default: 'red' }] })).toThrow("a token's name is lowercase letters, digits and dashes")
    expect(() => createKit({ tokens: [{ name: 'banner' }] })).toThrow('token "banner" needs a default')
  })
})

describe('milestone 9: a widget’s look', () => {
  it("sets the theme's values on its root, and says which theme and scheme", () => {
    const brand = defineTheme({ id: 'brand', values: { accent: 'teal' } })
    const { root, variable } = drawRoot({ kit: createKit({ themes: [lightTheme, brand] }), definition: hello, theme: 'brand' })
    expect(variable('accent')).toBe('teal')
    expect(root.attributes('data-theme')).toBe('brand')
    expect(root.attributes('data-scheme')).toBe('light')
  })

  it("switches to the theme's dark partner when it's drawn dark", () => {
    const { root, variable } = drawRoot({ kit: createKit({ themes: [lightTheme, darkTheme] }), definition: hello, scheme: 'dark' })
    expect(root.attributes('data-theme')).toBe('dark')
    expect(variable('bg')).toBe(darkTheme.values.bg)
  })

  it("lays them over each other: the kit's token defaults, the theme's, the widget's vars, then its variant's", () => {
    const kit = createKit({
      tokens: ['one', 'two', 'three', 'four'].map((name) => ({ name, default: 'kit' })),
      themes: [defineTheme({ id: 'brand', values: { two: 'theme', three: 'theme', four: 'theme' } })],
    })
    const definition = {
      ...hello,
      vars: { three: 'widget', four: 'widget' },
      variants: [{ id: 'loud', vars: { four: 'variant' } }],
    }
    const { variable } = drawRoot({ kit, definition, variant: 'loud' })
    expect(['one', 'two', 'three', 'four'].map(variable)).toEqual(['kit', 'theme', 'widget', 'variant'])
  })
})
