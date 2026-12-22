// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test'
import { firstFamily, fontFaces } from '../../src/site'
import { hasLatin } from '../../src/site/css/fonts'

const BASE = 'https://example.com/assets/site.css'

describe('fontFaces', () => {
  it('reads each face, taking the best file its src has, its address made whole', () => {
    const css = `@font-face{font-family:"Inter";font-weight:bold;font-style:italic;
      src:url(/fonts/inter.eot),url("../fonts/inter.woff") format("woff"),url('inter.woff2?v=2') format('woff2')}`
    expect(fontFaces(css, BASE)).toEqual([
      { family: 'Inter', weight: '700', style: 'italic', url: 'https://example.com/assets/inter.woff2?v=2', ending: 'woff2' },
    ])
  })

  it('knows a file by how its address ends, with no format', () => {
    const [face] = fontFaces('@font-face { font-family: Lora; src: url(https://cdn.example.com/lora.ttf) }', BASE)
    expect(face).toMatchObject({ family: 'Lora', weight: '400', style: 'normal', url: 'https://cdn.example.com/lora.ttf', ending: 'ttf' })
  })

  it('keeps a variable font’s two weights, and an oblique without its angle', () => {
    const [face] = fontFaces('@font-face{font-family:Flex;font-weight:100 900;font-style:oblique 10deg;src:url(flex.woff2)}', BASE)
    expect(face).toMatchObject({ weight: '100 900', style: 'oblique' })
  })

  it('takes a face cut into alphabets once, as its Latin part', () => {
    const css = `
      @font-face{font-family:Inter;src:url(cyrillic.woff2) format("woff2");unicode-range:U+0400-045F}
      @font-face{font-family:Inter;src:url(latin.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131}
      @font-face{font-family:Inter;src:url(again.woff2) format("woff2")}`
    expect(fontFaces(css, BASE).map((face) => face.url)).toEqual(['https://example.com/assets/latin.woff2'])
  })

  it('leaves out a face with no file a library keeps', () => {
    expect(fontFaces('@font-face{font-family:Old;src:url(old.eot),url(data:font/woff2;base64,AAAA) format("woff2")}', BASE)).toEqual([])
    expect(fontFaces('@font-face{src:url(nameless.woff2)}', BASE)).toEqual([])
  })
})

describe('hasLatin', () => {
  it('is true of no range, and of one with A to z in it', () => {
    expect(hasLatin(undefined)).toBe(true)
    expect(hasLatin('U+0100-024F, U+00??')).toBe(true)
    expect(hasLatin('U+0370-03FF')).toBe(false)
  })
})

describe('firstFamily', () => {
  it('is the family a stack starts with, unquoted', () => {
    expect(firstFamily('"Inter Tight", system-ui, sans-serif')).toBe('Inter Tight')
    expect(firstFamily(undefined)).toBe('')
  })
})
