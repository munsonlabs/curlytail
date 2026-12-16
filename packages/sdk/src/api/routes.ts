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
