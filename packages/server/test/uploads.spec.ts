// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vite-plus/test'
import { createHandler } from '../src/index'
import { createStore } from '../src/store/index'
import { memoryStorage } from './memoryStorage'

let ask: (method: string, path: string, body?: unknown) => Promise<Response>
let storage: ReturnType<typeof memoryStorage>

beforeEach(async () => {
  storage = memoryStorage()
  await createStore(storage).create({ id: 'news', name: 'News' })
  const handler = createHandler({ auth: () => true })
  ask = async (method, path, body) =>
    (await handler.fetch(
      new Request(`https://studio.example.com${path}`, {
        method,
        headers: { 'content-type': 'application/json' },
        ...(body !== undefined && { body: JSON.stringify(body) }),
      }),
      { storage },
    ))!
})

const answer = async (method: string, path: string, body?: unknown) => {
  const response = await ask(method, path, body)
  return { status: response.status, body: await response.json() }
}

const base64 = (bytes: Uint8Array) => Buffer.from(bytes).toString('base64')
const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 250])
const svg = new TextEncoder().encode('<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>')
const uploadImage = (name: string, bytes: Uint8Array) => answer('POST', '/api/libraries/news/images', { name, data: base64(bytes) })

const font = (start: string, more = [1, 2, 3, 250, 251, 252]) => new Uint8Array([...new TextEncoder().encode(start), ...more])
const woff2 = font('wOF2')
const uploadFont = (name: string, bytes: Uint8Array, more = {}) =>
  answer('POST', '/api/libraries/news/fonts/files', { name, data: base64(bytes), ...more })

describe('a library’s images', () => {
  it('has none to start with', async () => {
    expect(await answer('GET', '/api/libraries/news/images')).toEqual({ status: 200, body: { images: [] } })
  })

  it('keeps a PNG as <name>.<fingerprint>.png, listed with its size, published at an address that never changes', async () => {
    const { status, body } = await uploadImage('Site Logo@2x.PNG', png)
    expect(status).toBe(201)
    const [image] = body.images
    expect(image).toMatchObject({ name: 'Site Logo@2x', size: png.length })
    expect(image.file).toMatch(/^site-logo-2x\.[a-z0-9]{7}\.png$/)
    expect(image.url).toBe(`/published/news/images/${image.file}`)

    const published = await ask('GET', image.url)
    expect(published.headers.get('content-type')).toBe('image/png')
    expect(published.headers.get('cache-control')).toBe('public, max-age=31536000, immutable')
    expect(published.headers.get('access-control-allow-origin')).toBe('*')
    expect(new Uint8Array(await published.arrayBuffer())).toEqual(png)
  })

  it('keeps the same file once, and lists the newest first', async () => {
    await uploadImage('Site Logo@2x.PNG', png)
    expect((await uploadImage('Site Logo@2x.PNG', png)).body.images).toHaveLength(1)
    expect((await uploadImage('mark.svg', svg)).body.images.map(({ name }) => name)).toEqual(['mark', 'Site Logo@2x'])
  })

  it('publishes an SVG so that, opened on its own, it runs nothing', async () => {
    const [mark] = (await uploadImage('mark.svg', svg)).body.images
    const published = await ask('GET', mark.url)
    expect(published.headers.get('content-type')).toBe('image/svg+xml')
    expect(published.headers.get('content-security-policy')).toContain('sandbox')
    expect(published.headers.get('x-content-type-options')).toBe('nosniff')
  })

  it('refuses with a sentence a file whose bytes don’t start as its ending says, or that isn’t an image at all', async () => {
    expect(await uploadImage('fake.png', new Uint8Array([1, 2, 3, 4, 5]))).toEqual({
      status: 400,
      body: { error: 'fake.png isn’t a png image: its bytes don’t start as one’s do.' },
    })
    expect((await uploadImage('page.svg', new TextEncoder().encode('<html><script>1</script></html>'))).body.error).toContain('isn’t a svg image')
    expect((await uploadImage('notes.txt', png)).body.error).toBe('An image is a .png, .jpg, .gif, .webp, .avif or .svg file.')
    expect((await answer('POST', '/api/libraries/news/images', { name: 'a.png', data: '***' })).body.error).toContain('base64')
    expect((await answer('POST', '/api/libraries/news/images', { name: 'a.png' })).status).toBe(400)
    expect((await answer('POST', '/api/libraries/news/images', null)).status).toBe(400)
  })

  it('refuses one over 5 MB', async () => {
    const big = new Uint8Array(5 * 1024 * 1024 + 8)
    big.set(png)
    expect(await uploadImage('big.png', big)).toEqual({ status: 400, body: { error: 'big.png is over 5 MB.' } })
  })

  it('takes one away, and its address answers nothing', async () => {
    const [image] = (await uploadImage('logo.png', png)).body.images
    expect((await answer('DELETE', `/api/libraries/news/images/${image.file}`)).body).toEqual({ images: [] })
    expect((await ask('GET', image.url)).status).toBe(404)
    expect((await answer('DELETE', `/api/libraries/news/images/${image.file}`)).status).toBe(404)
  })

  it('publishes nothing that isn’t one of its images, and keeps none for a library that isn’t there or a webview', async () => {
    expect((await ask('GET', '/published/news/images/..%2F..%2Flibraries.json')).status).toBe(404)
    expect((await ask('GET', '/published/news/images/missing.1234567.png')).status).toBe(404)
    expect((await ask('GET', '/published/news/images/%E0.png')).status).toBe(404)
    expect((await uploadImage('logo.png', png)).status).toBe(201)
    expect((await answer('POST', '/api/libraries/sport/images', { name: 'logo.png', data: base64(png) })).status).toBe(404)
    expect(await answer('POST', '/api/libraries/news.player/images', { name: 'logo.png', data: base64(png) })).toEqual({
      status: 400,
      body: { error: 'A webview has its library’s images: they’re news’s.' },
    })
  })

  it('goes to the trash with its library, and comes back with it', async () => {
    const [image] = (await uploadImage('logo.png', png)).body.images
    await createStore(storage).remove('news')
    expect((await ask('GET', image.url)).status).toBe(404)
    await createStore(storage).restore('news')
    expect(new Uint8Array(await (await ask('GET', image.url)).arrayBuffer())).toEqual(png)
  })
})

describe('a library’s fonts', () => {
  it('has none to start with, and an empty stylesheet, where a library the studio hasn’t got has none', async () => {
    expect((await answer('GET', '/api/libraries/news/fonts')).body).toEqual({ fonts: {} })
    const css = await ask('GET', '/published/news/fonts.css')
    expect(css.status).toBe(200)
    expect(css.headers.get('content-type')).toBe('text/css; charset=utf-8')
    expect(await css.text()).toBe('')
    expect((await ask('GET', '/published/sport/fonts.css')).status).toBe(404)
  })

  it('keeps a font file as a face read from its name, in fonts.css with an @font-face for it that anyone can load', async () => {
    const { status, body } = await uploadFont('Inter-BoldItalic.woff2', woff2)
    expect(status).toBe(201)
    const [face] = body.fonts.faces
    expect(face).toMatchObject({ family: 'Inter', weight: '700', style: 'italic' })
    expect(face.file).toMatch(/^inter-bolditalic\.[a-z0-9]{7}\.woff2$/)
    expect(body.fonts.css).toBe('/published/news/fonts.css')

    const css = await ask('GET', '/published/news/fonts.css')
    expect(css.headers.get('content-type')).toBe('text/css; charset=utf-8')
    expect(css.headers.get('cache-control')).toBe('no-cache')
    expect(css.headers.get('access-control-allow-origin')).toBe('*')
    expect(await css.text()).toContain(
      `font-family: "Inter";\n  src: local("Inter Bold Italic"), local("Inter-BoldItalic"), url("fonts/${face.file}") format("woff2");`,
    )

    const published = await ask('GET', `/published/news/fonts/${face.file}`)
    expect(published.headers.get('content-type')).toBe('font/woff2')
    expect(published.headers.get('cache-control')).toBe('public, max-age=31536000, immutable')
    expect(new Uint8Array(await published.arrayBuffer())).toEqual(woff2)
  })

  it('writes an @font-face for each face, each kind as its own', async () => {
    await uploadFont('Inter-BoldItalic.woff2', woff2)
    expect((await uploadFont('Inter-BoldItalic.woff2', woff2)).body.fonts.faces).toHaveLength(1)
    const { body } = await uploadFont('Playfair.ttf', font('\x00\x01\x00\x00'), { family: 'Playfair Display', weight: '100 900' })
    expect(body.fonts.faces.map(({ family, weight }) => [family, weight])).toEqual([
      ['Inter', '700'],
      ['Playfair Display', '100 900'],
    ])
    const css = await (await ask('GET', '/published/news/fonts.css')).text()
    expect(css.match(/@font-face/g)).toHaveLength(2)
    expect(css).toContain('format("truetype")')
  })

  it('says what a file is a font of, beside the address of the app’s own stylesheet', async () => {
    const [face] = (await uploadFont('Inter-BoldItalic.woff2', woff2)).body.fonts.faces
    const sent = { url: 'https://example.com/fonts.css', faces: [{ file: face.file, family: 'Inter Tight', weight: '800', style: 'normal' }] }
    const { body } = await answer('PUT', '/api/libraries/news/fonts', { fonts: sent })
    expect(body.fonts).toEqual({ url: 'https://example.com/fonts.css', faces: sent.faces, css: '/published/news/fonts.css' })
    expect(await (await ask('GET', '/published/news/fonts.css')).text()).toContain('font-family: "Inter Tight"')
  })

  it('refuses what isn’t a font, is over 2 MB, or would break the stylesheet', async () => {
    expect((await uploadFont('notes.txt', woff2)).body.error).toBe('A font is a .woff2, .woff, .ttf or .otf file.')
    expect((await uploadFont('Fake.woff2', new Uint8Array([1, 2, 3, 4, 5]))).body.error).toContain('isn’t a woff2 font')
    expect(
      (
        await uploadFont(
          'Big.woff2',
          font(
            'wOF2',
            Array.from({ length: 2 * 1024 * 1024 }, () => 7),
          ),
        )
      ).body.error,
    ).toBe('Big.woff2 is over 2 MB.')
    expect((await uploadFont('Odd.woff2', font('wOF2', [9]), { family: 'A"; } * { display: none' })).body.error).toContain('family')
    const [face] = (await uploadFont('Inter-Bold.woff2', woff2)).body.fonts.faces
    expect((await answer('PUT', '/api/libraries/news/fonts', { fonts: { faces: [{ file: face.file, weight: 'heavy' }] } })).status).toBe(400)
    expect((await answer('PUT', '/api/libraries/news/fonts', { fonts: { url: 'javascript:alert(1)' } })).status).toBe(400)
    expect((await answer('PUT', '/api/libraries/news/fonts', {})).status).toBe(400)
  })

  it('takes a file away, and the stylesheet’s faces with the last of them', async () => {
    await uploadFont('Inter-Bold.woff2', woff2)
    const { faces } = (await uploadFont('Playfair.otf', font('OTTO'))).body.fonts
    expect((await answer('DELETE', `/api/libraries/news/fonts/files/${faces[0].file}`)).body.fonts.faces).toEqual([faces[1]])
    expect((await ask('GET', `/published/news/fonts/${faces[0].file}`)).status).toBe(404)
    expect((await answer('DELETE', `/api/libraries/news/fonts/files/${faces[0].file}`)).status).toBe(404)
    expect((await answer('DELETE', `/api/libraries/news/fonts/files/${faces[1].file}`)).body.fonts).toEqual({})
    expect(await (await ask('GET', '/published/news/fonts.css')).text()).toBe('')
  })
})
