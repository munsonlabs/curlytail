import { describe, expect, it } from 'vite-plus/test'
import { faceFromFileName, faceProblem, fontsCss } from '@curlytail/sdk/api'

describe('a library’s fonts', () => {
  it('guess what a file is a font of from its name', () => {
    expect(faceFromFileName('Inter-BoldItalic.woff2')).toEqual({ family: 'Inter', weight: '700', style: 'italic' })
    expect(faceFromFileName('inter-v12-latin-600.woff2')).toEqual({ family: 'Inter', weight: '600', style: 'normal' })
    expect(faceFromFileName('Inter[wght].woff2')).toEqual({ family: 'Inter', weight: '100 900', style: 'normal' })
    expect(faceFromFileName('InterDisplay-ExtraBold.ttf')).toEqual({ family: 'Inter Display', weight: '800', style: 'normal' })
  })

  it('refuse a face that would break the stylesheet, in a sentence', () => {
    expect(faceProblem({ family: 'Inter', weight: '700', style: 'normal' })).toBeUndefined()
    expect(faceProblem({ family: 'In"ter', weight: '700', style: 'normal' })).toMatch(/family/)
    expect(faceProblem({ family: 'Inter\\', weight: '700', style: 'normal' })).toMatch(/family/)
    expect(faceProblem({ family: 'Inter', weight: 'heavy', style: 'normal' })).toMatch(/weight/)
  })

  it('make a stylesheet, the font as the device has it first', () => {
    const css = fontsCss([{ file: 'inter-bold.k3x9.woff2', family: 'Inter', weight: '700', style: 'normal' }])
    expect(css).toContain('src: local("Inter Bold"), local("Inter-Bold"), url("fonts/inter-bold.k3x9.woff2") format("woff2");')
  })
})
