import { PATHS } from './api'
import { matchPath } from './matchPath'
import type { Role } from './roles'

// `role`, the least a person needs to be refused nothing: in the library a path names, else across the studio.
export interface ServerRoute {
  method: string
  path: string
  does: string
  role?: Role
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
    id: 'libraries',
    title: 'Libraries',
    about: 'The studio’s libraries: each a set of widgets an app loads.',
    routes: [
      {
        method: 'GET',
        path: PATHS.libraries,
        role: 'viewer',
        does: 'Every library shared with whoever asks, with how many widgets it has and their role in it.',
      },
      {
        method: 'GET',
        path: PATHS.librarySummaries,
        role: 'viewer',
        does: 'Every library shared with whoever asks at once, with its drafts, the samples it keeps, its look, its webviews’ parts and what each module says of it.',
      },
      {
        method: 'POST',
        path: PATHS.libraries,
        role: 'editor',
        does: 'Makes a library, empty, shared with whoever made it as its publisher.',
        body: { id: 'news', name: 'News' },
      },
      {
        method: 'DELETE',
        path: PATHS.library,
        role: 'publisher',
        does: 'Deletes a library: its drafts and what it published go to the trash, kept for 30 days, and apps loading it find nothing.',
      },
      {
        method: 'GET',
        path: PATHS.trash,
        role: 'viewer',
        does: 'The libraries deleted in the last 30 days that whoever asks could bring back, newest gone first, each with when it went and when it goes for good.',
      },
      {
        method: 'POST',
        path: PATHS.restoreLibrary,
        role: 'publisher',
        does: 'Brings a deleted library back from the trash, as it was, what it published served again.',
      },
    ],
  },
  {
    id: 'access',
    title: 'Access',
    about:
      'Who may do what. A viewer looks, an editor also changes drafts, a publisher also publishes, makes live and deletes: each across the studio, as the sign-in says, and in each library as it’s shared (an admin is a publisher of every one). A route needing more than the person has is refused (403, in a sentence); a library they can’t see is a 404.',
    routes: [
      { method: 'GET', path: PATHS.me, role: 'viewer', does: 'Who’s signed in, their role across the studio, and whether they’re an admin.' },
      { method: 'GET', path: PATHS.access, role: 'viewer', does: 'Who the library is shared with, each at their role in it.' },
      {
        method: 'PUT',
        path: PATHS.access,
        role: 'publisher',
        does: 'Shares it: with everyone at their role across the studio or not, and with each email, @domain, group or client at a role; refused (400) with no publisher left.',
        body: { access: { everyone: false, shares: [{ who: 'sam@example.com', role: 'publisher' }] } },
      },
    ],
  },
  {
    id: 'drafts',
    title: 'Drafts',
    about:
      'What’s being edited: a library’s widgets, layouts, look, icons and samples, each saved whole. A save sent with the revision it was read at is refused (409) once someone else has saved since, so nobody’s work is written over.',
    routes: [
      { method: 'GET', path: PATHS.drafts, role: 'viewer', does: 'The widgets being edited, and the revision they were read at.' },
      { method: 'PUT', path: PATHS.drafts, role: 'editor', does: 'Replaces them, answering the next revision.', body: { widgets: [], revision: 1 } },
      { method: 'GET', path: PATHS.layouts, role: 'viewer', does: 'The layouts being edited (null before any), and their revision.' },
      { method: 'PUT', path: PATHS.layouts, role: 'editor', does: 'Replaces them.', body: { layouts: [], revision: 1 } },
      { method: 'GET', path: PATHS.theme, role: 'viewer', does: 'The library’s own look: token values over the kit’s theme, and their revision.' },
      { method: 'PUT', path: PATHS.theme, role: 'editor', does: 'Replaces it.', body: { vars: { '--w-accent': '#07866b' }, revision: 1 } },
      {
        method: 'GET',
        path: PATHS.themeTemplate,
        role: 'viewer',
        does: 'The template’s look as the library last took it (null before it has), to tell what the template has changed since.',
      },
      {
        method: 'PUT',
        path: PATHS.themeTemplate,
        role: 'editor',
        does: 'Replaces it, or with null forgets it.',
        body: { template: { base: { '--w-accent': '#07866b' } } },
      },
      { method: 'GET', path: PATHS.icons, role: 'viewer', does: 'The library’s icon set: a base set, and its own SVGs.' },
      { method: 'PUT', path: PATHS.icons, role: 'editor', does: 'Replaces it.', body: { icons: { base: 'lucide' } } },
      {
        method: 'GET',
        path: PATHS.samples,
        role: 'viewer',
        does: 'What it’s drawn with while edited: where the app’s data loads from, and samples kept with it.',
      },
      {
        method: 'PUT',
        path: PATHS.samples,
        role: 'editor',
        does: 'Replaces them.',
        body: { samples: { feeds: [{ url: 'https://example.com/feed.json', label: 'Home' }] } },
      },
      {
        method: 'PUT',
        path: PATHS.preview,
        role: 'editor',
        does: 'The files its phone preview reads, by name, as the app makes them from its samples.',
        body: { files: { 'feed.json': {} } },
      },
      { method: 'GET', path: PATHS.history, role: 'viewer', does: 'Snapshots of its widgets, look and layouts as they were saved, newest first.' },
      { method: 'GET', path: PATHS.snapshot, role: 'viewer', does: 'One snapshot: its widgets, look and layouts.' },
      {
        method: 'POST',
        path: PATHS.restoreHistory,
        role: 'editor',
        does: 'Makes a snapshot the drafts again, as a snapshot of its own, so it can be undone.',
      },
    ],
  },
  {
    id: 'settings',
    title: 'Settings',
    about: 'The studio’s own: the addresses it opens what’s published at, and its branding.',
    routes: [
      { method: 'GET', path: PATHS.settings, role: 'viewer', does: 'The studio’s settings.' },
      {
        method: 'PUT',
        path: PATHS.settings,
        role: 'publisher',
        does: 'Replaces them, refused (400, in a sentence) when one isn’t as it should be.',
        body: { settings: { addresses: { page: 'https://example.com/app' }, branding: { name: 'Newsroom', accent: '#07866b' } } },
      },
    ],
  },
  {
    id: 'published',
    title: 'Published',
    about:
      'What apps load: open to anyone, with no login. A file named by its hash never changes, so it’s cached for good; any other, the index first, is asked for fresh.',
    open: true,
    routes: [
      { method: 'GET', path: PATHS.published, does: 'A published file: JSON, under a name of letters, digits and dashes, folders before it.' },
      { method: 'GET', path: PATHS.publishedImage, does: 'One of a library’s uploaded images, which never changes.' },
      {
        method: 'GET',
        path: PATHS.publishedFontsCss,
        does: 'The stylesheet made from a library’s uploaded fonts, empty when it has none, asked for fresh.',
      },
      { method: 'GET', path: PATHS.publishedFont, does: 'One of a library’s uploaded font files, which never changes.' },
      { method: 'GET', path: PATHS.previewFile, does: 'A file of a library’s phone preview, never kept.' },
    ],
  },
  {
    id: 'uploads',
    title: 'Images and fonts',
    about:
      'A library’s own files, each sent as base64, checked by its ending, its size and how its bytes start, and published as it’s saved under a name with its fingerprint, so it’s cached for good.',
    routes: [
      { method: 'GET', path: PATHS.images, role: 'viewer', does: 'Its uploaded images, newest first, each with where it’s published.' },
      {
        method: 'POST',
        path: PATHS.images,
        role: 'editor',
        does: 'Uploads an image (.png, .jpg, .gif, .webp, .avif, .svg), at most 5 MB. It’s live at once, at /published/:library/images/:file.',
        body: { name: 'logo.svg', data: 'PHN2ZyB4bWxucz0i…' },
      },
      { method: 'DELETE', path: PATHS.image, role: 'editor', does: 'Takes an image away.' },
      {
        method: 'GET',
        path: PATHS.fonts,
        role: 'viewer',
        does: 'Its fonts: the app’s own stylesheet’s address, the font files uploaded for it, and where the stylesheet made from them is.',
      },
      {
        method: 'PUT',
        path: PATHS.fonts,
        role: 'editor',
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
        role: 'editor',
        does: 'Uploads a font file (.woff2, .woff, .ttf, .otf), at most 2 MB. It’s live at once, in the stylesheet at /published/:library/fonts.css.',
        body: { name: 'Inter-Bold.woff2', data: '<base64>' },
      },
      { method: 'DELETE', path: PATHS.fontFile, role: 'editor', does: 'Takes a font file away, and its face out of the stylesheet.' },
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
        role: 'publisher',
        does: 'Publishes a file of the studio’s own, JSON only and outside every library’s folder, read under /published/.',
        body: { title: 'Hello' },
      },
    ],
  },
  {
    id: 'mcp',
    title: 'Agents',
    about:
      'An agent connects over MCP (Streamable HTTP), each message a JSON-RPC POST answered as JSON, with a token as any script, as the person it names. /mcp/<library> has the tools for that library’s kit.',
    routes: [
      { method: 'POST', path: PATHS.mcp, role: 'viewer', does: 'An MCP message: the modules’ tools, each held to the role it needs.' },
      { method: 'POST', path: PATHS.libraryMcp, role: 'viewer', does: 'An MCP message, with the tools for the library’s kit.' },
      { method: 'GET', path: PATHS.mcp, role: 'viewer', does: 'Answered 405: the server sends nothing of its own to listen for.' },
      { method: 'GET', path: PATHS.libraryMcp, role: 'viewer', does: 'Answered 405, as GET /mcp is.' },
      { method: 'DELETE', path: PATHS.mcp, role: 'viewer', does: 'Answered 405: there’s no session to end.' },
      { method: 'DELETE', path: PATHS.libraryMcp, role: 'viewer', does: 'Answered 405, as DELETE /mcp is.' },
    ],
  },
  {
    id: 'server',
    title: 'Server',
    about: 'The server itself, open to anyone: a host’s checks ask it with no login, and a client where to sign in.',
    open: true,
    routes: [
      { method: 'GET', path: PATHS.health, does: 'Whether the server and its storage answer.' },
      {
        method: 'GET',
        path: PATHS.protectedResource,
        does: 'Where a client signs in for a token the API takes: the provider’s issuer, for the API (RFC 9728).',
      },
      { method: 'GET', path: PATHS.protectedResourceOf, does: 'The same, for an address under the API, as a 401 there points to.' },
    ],
  },
]

/**
 * The route a call goes to, by its method and path: as a route table names it (`PUT /api/libraries/:library/layouts`),
 * or as the call is made (`PUT /api/libraries/news/layouts`); nothing when no route in `groups` answers it.
 */
export function routeFor(groups: readonly RouteGroup[], call: string): ServerRoute | undefined {
  const [method, address = ''] = call.split(' ')
  const path = address.split('?')[0]!
  const routes = groups.flatMap((group) => group.routes).filter((route) => route.method === method)
  return routes.find((route) => route.path === path) ?? routes.find((route) => matchPath(route.path, path))
}
