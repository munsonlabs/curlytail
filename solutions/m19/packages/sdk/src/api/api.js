export const API_BASE = '/api'
export const LIBRARIES_BASE = `${API_BASE}/libraries`
export const PUBLISHED_BASE = '/published'

/** What an app loads of a library's channel: Live's index, or Preview's. */
export const CHANNEL_FILES = { live: 'index.json', preview: 'index.preview.json' }

/** Every path the server answers, written once: the server registers them, and the client asks for them. */
export const PATHS = {
  health: `${API_BASE}/health`,
  published: `${PUBLISHED_BASE}/*`,
  publish: `${API_BASE}/published/*`,
  libraries: LIBRARIES_BASE,
  trash: `${LIBRARIES_BASE}/trash`,
  restoreLibrary: `${LIBRARIES_BASE}/trash/:library/restore`,
  library: `${LIBRARIES_BASE}/:library`,
  drafts: `${LIBRARIES_BASE}/:library/drafts`,
  layouts: `${LIBRARIES_BASE}/:library/layouts`,
  theme: `${LIBRARIES_BASE}/:library/theme`,
  history: `${LIBRARIES_BASE}/:library/history`,
  historyEntry: `${LIBRARIES_BASE}/:library/history/:entry`,
  restoreHistory: `${LIBRARIES_BASE}/:library/history/:entry/restore`,
  images: `${LIBRARIES_BASE}/:library/images`,
  publishedImage: `${PUBLISHED_BASE}/:library/images/:file`,
}

/** `path` with each `:name` in it filled in from `params`, encoded: `fill(PATHS.drafts, { library: 'news' })`. */
export function fill(path, params) {
  return path.replace(/:(\w+)/g, (_, name) => {
    if (params[name] === undefined) throw new Error(`[curlytail] fill("${path}") was given no ${name}.`)
    return encodeURIComponent(params[name])
  })
}

const ofLibrary = (path) => (library) => fill(path, { library })
const ofEntry = (path) => (library, entry) => fill(path, { library, entry })

/** Each path filled in, as the client asks for it: `apiPaths.drafts('news')`. */
export const apiPaths = {
  libraries: () => PATHS.libraries,
  trash: () => PATHS.trash,
  restoreLibrary: ofLibrary(PATHS.restoreLibrary),
  library: ofLibrary(PATHS.library),
  drafts: ofLibrary(PATHS.drafts),
  layouts: ofLibrary(PATHS.layouts),
  theme: ofLibrary(PATHS.theme),
  history: ofLibrary(PATHS.history),
  historyEntry: ofEntry(PATHS.historyEntry),
  restoreHistory: ofEntry(PATHS.restoreHistory),
  images: ofLibrary(PATHS.images),
}
