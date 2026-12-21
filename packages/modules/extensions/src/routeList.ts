import type { RouteGroup } from '@curlytail/sdk/api'
import { EXTENSIONS_PATHS } from './paths'

// The module's routes, each with the least role it needs, as `SERVER_ROUTES` is the server's own: the studio's API page
// lists them, and a control asks `host.access.canCall` of the one it calls.
export const EXTENSIONS_ROUTES: RouteGroup[] = [
  {
    id: 'extensions',
    title: 'Extensions',
    about:
      'A library’s own blocks, added to its app’s kit: each a build’s files kept as a copy named for what’s in it, published beside the library so a release brings the very code it went out with; or a dev link, a dev server’s module, kept by no release.',
    routes: [
      {
        method: 'GET',
        path: EXTENSIONS_PATHS.extensions,
        role: 'viewer',
        does: 'Its extensions: each kept copy and dev link, with what’s in it and who added it.',
      },
      {
        method: 'POST',
        path: EXTENSIONS_PATHS.extensions,
        role: 'editor',
        does: 'Adds one: a build’s files, unzipped, as base64 by path with its manifest, or a dev server’s module address. One called the same takes its place.',
        body: { name: 'chart-blocks', files: { 'chart.js': '<base64>' }, manifest: { entry: 'chart.js', styles: [] } },
      },
      {
        method: 'POST',
        path: EXTENSIONS_PATHS.fetch,
        role: 'editor',
        does: 'Fetches a zip from its address, for the studio to add, as a page can seldom read another site’s.',
        body: { url: 'https://example.com/chart-blocks.zip' },
      },
      {
        method: 'PUT',
        path: EXTENSIONS_PATHS.blocks,
        role: 'editor',
        does: 'What a kept copy’s blocks are, as a studio’s page found them loading it: a release is checked with them.',
        body: { blocks: { Chart: { props: {} } } },
      },
      { method: 'DELETE', path: EXTENSIONS_PATHS.extension, role: 'editor', does: 'Takes one off: releases out there keep it.' },
    ],
  },
  {
    id: 'extension-files',
    title: 'Extension files',
    about: 'A kept copy’s files, open to any app: named for what’s in them, so cached for good.',
    open: true,
    routes: [{ method: 'GET', path: '/published/:library/extensions/:id/*', does: 'One of a kept copy’s files.' }],
  },
]
