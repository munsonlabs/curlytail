import { PATHS } from './api'

export interface ServerRoute {
  method: string
  path: string
  does: string
  body?: unknown
}

export interface RouteGroup {
  id: string
  title: string
  about: string
  open?: boolean
  routes: ServerRoute[]
}

export const SERVER_ROUTES: RouteGroup[] = [
  {
    id: 'published',
    title: 'Published',
    about:
      'What apps load: open to anyone, with no login. A file named by its hash never changes, so it’s cached for good; any other, the index first, is asked for fresh.',
    open: true,
    routes: [
      { method: 'GET', path: PATHS.published, does: 'A published file: JSON, under a name of letters, digits and dashes, folders before it.' },
      { method: 'GET', path: PATHS.publishedImage, does: 'One of a library’s uploaded images, which never changes.' },
      { method: 'GET', path: PATHS.publishedFontsCss, does: 'The stylesheet made from a library’s uploaded fonts, asked for fresh.' },
      { method: 'GET', path: PATHS.publishedFont, does: 'One of a library’s uploaded font files, which never changes.' },
    ],
  },
  {
    id: 'uploads',
    title: 'Images and fonts',
    about:
      'A library’s own files, each sent as base64, checked by its ending, its size and how its bytes start, and published as it’s saved under a name with its fingerprint, so it’s cached for good.',
    routes: [
      { method: 'GET', path: PATHS.images, does: 'Its uploaded images, newest first, each with where it’s published.' },
      {
        method: 'POST',
        path: PATHS.images,
        does: 'Uploads an image (.png, .jpg, .gif, .webp, .avif, .svg), at most 5 MB. It’s live at once, at /published/:library/images/:file.',
        body: { name: 'logo.svg', data: 'PHN2ZyB4bWxucz0i…' },
      },
      { method: 'DELETE', path: PATHS.image, does: 'Takes an image away.' },
      {
        method: 'GET',
        path: PATHS.fonts,
        does: 'Its fonts: the app’s own stylesheet’s address, the font files uploaded for it, and where the stylesheet made from them is.',
      },
      {
        method: 'PUT',
        path: PATHS.fonts,
        does: 'Sets the stylesheet’s address, and what each uploaded file is a font of.',
        body: {
          fonts: {
            url: 'https://example.com/fonts.css',
            faces: [{ file: 'inter-bold.1x2y3z4.woff2', family: 'Inter', weight: '700', style: 'normal' }],
          },
        },
      },
      {
        method: 'POST',
        path: PATHS.fontFiles,
        does: 'Uploads a font file (.woff2, .woff, .ttf, .otf), at most 2 MB. It’s live at once, in the stylesheet at /published/:library/fonts.css.',
        body: { name: 'Inter-Bold.woff2', data: '<base64>' },
      },
      { method: 'DELETE', path: PATHS.fontFile, does: 'Takes a font file away, and its face out of the stylesheet.' },
    ],
  },
  {
    id: 'publishing',
    title: 'Publishing',
    about: 'What the studio publishes, behind its sign-in.',
    routes: [
      {
        method: 'PUT',
        path: PATHS.publish,
        does: 'Publishes a file, JSON only, read at the same name under /published/.',
        body: { title: 'Hello' },
      },
    ],
  },
  {
    id: 'server',
    title: 'Server',
    about: 'The server itself.',
    routes: [{ method: 'GET', path: PATHS.health, does: 'Whether the server and its storage answer.' }],
  },
]
