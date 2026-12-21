import type { RouteGroup } from '@curlytail/sdk/api'
import { RELEASES_PATHS } from './paths'

// The module's routes, each with the least role it needs, as `SERVER_ROUTES` is the server's own: the studio's API page
// lists them, and a control asks `host.access.canCall` of the one it calls.
export const RELEASES_ROUTES: RouteGroup[] = [
  {
    id: 'releases',
    title: 'Releases',
    about:
      'A library published: each publish a release that never changes, checked against the app it’s for, and Live and Preview each pointing at one, what an app’s page reads.',
    routes: [
      {
        method: 'GET',
        path: RELEASES_PATHS.releases,
        role: 'viewer',
        does: 'Its releases, newest first, what’s on Live and Preview, and each time one went there.',
      },
      {
        method: 'POST',
        path: RELEASES_PATHS.releases,
        role: 'publisher',
        does: 'Publishes a release of what’s sent, checked against the build its app has installed, and puts it on Preview.',
        body: { note: 'The election results', publication: {} },
      },
      {
        method: 'POST',
        path: RELEASES_PATHS.channel,
        role: 'publisher',
        does: 'Puts a release on a channel, live or preview, checked again against the build installed now.',
        body: { release: 3 },
      },
      {
        method: 'POST',
        path: RELEASES_PATHS.restore,
        role: 'editor',
        does: 'Makes a release’s widgets the drafts again, and its extensions the library’s.',
      },
      { method: 'GET', path: RELEASES_PATHS.builds, role: 'viewer', does: 'The builds installed where its apps are, each with what it can draw.' },
      { method: 'GET', path: RELEASES_PATHS.versions, role: 'viewer', does: 'A widget’s versions, one each release that changed it.' },
      { method: 'GET', path: RELEASES_PATHS.version, role: 'viewer', does: 'One of a widget’s versions, as it went out.' },
      {
        method: 'POST',
        path: RELEASES_PATHS.rollback,
        role: 'editor',
        does: 'Makes one of a widget’s versions its draft again.',
        body: { version: 2 },
      },
      {
        method: 'POST',
        path: RELEASES_PATHS.installCheck,
        role: 'viewer',
        does: 'Before a deploy: whether every library running a build still draws what’s live and in preview with it.',
      },
    ],
  },
]
