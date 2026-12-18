import { PATHS } from './api.js'

/** Every route the server answers, as data, by group: what a page listing the API draws, and what a test holds the handler to. */
export const SERVER_ROUTES = [
  {
    id: 'libraries',
    title: 'Libraries',
    routes: [
      { method: 'GET', path: PATHS.libraries, does: 'Every library, with how many widgets it has.' },
      { method: 'POST', path: PATHS.libraries, does: 'Makes a library, empty.' },
      { method: 'DELETE', path: PATHS.library, does: 'Moves a library to the trash, with what it published.' },
      { method: 'GET', path: PATHS.trash, does: 'The libraries deleted in the last 30 days, newest gone first.' },
      { method: 'POST', path: PATHS.restoreLibrary, does: 'Brings a library back from the trash, as it was.' },
    ],
  },
  {
    id: 'drafts',
    title: 'Drafts',
    routes: [
      { method: 'GET', path: PATHS.drafts, does: 'The widgets being edited, and their revision.' },
      { method: 'PUT', path: PATHS.drafts, does: 'Replaces them, refused (409) when sent with an older revision.' },
      { method: 'GET', path: PATHS.layouts, does: 'The layouts being edited (null before any), and their revision.' },
      { method: 'PUT', path: PATHS.layouts, does: 'Replaces them.' },
      { method: 'GET', path: PATHS.theme, does: 'The library’s own look, and its revision.' },
      { method: 'PUT', path: PATHS.theme, does: 'Replaces it.' },
      { method: 'GET', path: PATHS.history, does: 'Snapshots of its widgets, look and layouts, newest first.' },
      { method: 'GET', path: PATHS.historyEntry, does: 'One snapshot.' },
      { method: 'POST', path: PATHS.restoreHistory, does: 'Makes a snapshot the drafts again, as a snapshot of its own.' },
    ],
  },
  {
    id: 'images',
    title: 'Images',
    routes: [
      { method: 'GET', path: PATHS.images, does: 'Its uploaded images, newest first.' },
      { method: 'POST', path: PATHS.images, does: 'Uploads an image, as base64, checked by its ending, its size and its first bytes.' },
    ],
  },
  {
    id: 'published',
    title: 'Published',
    open: true,
    routes: [
      { method: 'GET', path: PATHS.published, does: 'A published file, for any app.' },
      { method: 'GET', path: PATHS.publishedImage, does: 'An uploaded image, which never changes.' },
      { method: 'PUT', path: PATHS.publish, does: 'Publishes a file, JSON only, behind the lock.' },
    ],
  },
  {
    id: 'server',
    title: 'Server',
    routes: [{ method: 'GET', path: PATHS.health, does: 'Whether the server and its storage answer.' }],
  },
]
