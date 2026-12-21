import type { RouteGroup } from '@curlytail/sdk/api'
import { BUILDS_PATHS } from './paths'

// The module's routes, each with the least role it needs, as `SERVER_ROUTES` is the server's own: the studio's API page
// lists them, and a control asks `host.access.canCall` of the one it calls.
export const BUILDS_ROUTES: RouteGroup[] = [
  {
    id: 'builds',
    title: 'Apps',
    about: 'Where each library’s app is installed: the address its app.json is at, and what the server reads there.',
    routes: [
      {
        method: 'GET',
        path: BUILDS_PATHS.libraries,
        role: 'viewer',
        does: 'Every library’s apps, by name, and the address a new library’s app is offered.',
      },
      {
        method: 'GET',
        path: BUILDS_PATHS.library,
        role: 'viewer',
        does: 'A library’s apps, each with what’s installed at its address or why it couldn’t be read, and the one it’s edited with.',
      },
      {
        method: 'PUT',
        path: BUILDS_PATHS.library,
        role: 'editor',
        does: 'Names a library’s apps and the one it’s edited with, answering them read.',
        body: { apps: [{ name: 'Production', address: 'https://app.example.com/curlytail' }], edit: 'Production' },
      },
    ],
  },
]
