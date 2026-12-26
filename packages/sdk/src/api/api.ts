export const API_BASE = '/api'
const LIBRARIES_BASE = `${API_BASE}/libraries`
export const PUBLISHED_BASE = '/published'

export const CHANNEL_FILES = { live: 'index.json', preview: 'index.preview.json' } as const

export type Channel = keyof typeof CHANNEL_FILES

export function channelFile(channel: Channel, webview?: string): string {
  const file = CHANNEL_FILES[channel]
  return webview ? file.replace(/^index/, `index.${webview}`) : file
}

export const PATHS = {
  health: `${API_BASE}/health`,
  me: `${API_BASE}/me`,
  published: `${PUBLISHED_BASE}/*`,
  publish: `${API_BASE}/published/*`,
  libraries: LIBRARIES_BASE,
  librarySummaries: `${LIBRARIES_BASE}/summary`,
  trash: `${LIBRARIES_BASE}/trash`,
  restoreLibrary: `${LIBRARIES_BASE}/trash/:library/restore`,
  settings: `${API_BASE}/settings`,
  library: `${LIBRARIES_BASE}/:library`,
  access: `${LIBRARIES_BASE}/:library/access`,
  drafts: `${LIBRARIES_BASE}/:library/drafts`,
  layouts: `${LIBRARIES_BASE}/:library/layouts`,
  theme: `${LIBRARIES_BASE}/:library/theme`,
  themeTemplate: `${LIBRARIES_BASE}/:library/theme/template`,
  icons: `${LIBRARIES_BASE}/:library/icons`,
  samples: `${LIBRARIES_BASE}/:library/samples`,
  fonts: `${LIBRARIES_BASE}/:library/fonts`,
  fontFiles: `${LIBRARIES_BASE}/:library/fonts/files`,
  fontFile: `${LIBRARIES_BASE}/:library/fonts/files/:file`,
  images: `${LIBRARIES_BASE}/:library/images`,
  image: `${LIBRARIES_BASE}/:library/images/:file`,
  preview: `${LIBRARIES_BASE}/:library/preview`,
  history: `${LIBRARIES_BASE}/:library/history`,
  snapshot: `${LIBRARIES_BASE}/:library/history/:snapshot`,
  restoreHistory: `${LIBRARIES_BASE}/:library/history/:snapshot/restore`,
  publishedImage: `${PUBLISHED_BASE}/:library/images/:file`,
  publishedFontsCss: `${PUBLISHED_BASE}/:library/fonts.css`,
  publishedFont: `${PUBLISHED_BASE}/:library/fonts/:file`,
  previewFile: `${PUBLISHED_BASE}/samples/:library/:name`,
  mcp: '/mcp',
  libraryMcp: '/mcp/:library',
  protectedResource: '/.well-known/oauth-protected-resource',
  protectedResourceOf: '/.well-known/oauth-protected-resource/*',
} as const

export function fillPath(path: string, params: Record<string, string>): string {
  return path.replace(/:(\w+)/g, (_, name: string) => {
    if (params[name] === undefined) throw new Error(`[curlytail] fillPath("${path}") was given no ${name}.`)
    return encodeURIComponent(params[name])
  })
}

const ofLibrary = (path: string) => (library: string) => fillPath(path, { library })
const ofFile = (path: string) => (library: string, file: string) => fillPath(path, { library, file })
const ofSnapshot = (path: string) => (library: string, snapshot: string) => fillPath(path, { library, snapshot })

// A published file's name is a path of its own (`stories/widgets/card.k3x9a.json`), so it's left as it is.
const underBase = (path: string) => (file: string) => path.replace('*', file)

export const apiPaths = {
  health: () => PATHS.health,
  me: () => PATHS.me,
  published: underBase(PATHS.published),
  publish: underBase(PATHS.publish),
  libraries: () => PATHS.libraries,
  librarySummaries: () => PATHS.librarySummaries,
  trash: () => PATHS.trash,
  restoreLibrary: ofLibrary(PATHS.restoreLibrary),
  settings: () => PATHS.settings,
  library: ofLibrary(PATHS.library),
  access: ofLibrary(PATHS.access),
  drafts: ofLibrary(PATHS.drafts),
  layouts: ofLibrary(PATHS.layouts),
  theme: ofLibrary(PATHS.theme),
  themeTemplate: ofLibrary(PATHS.themeTemplate),
  icons: ofLibrary(PATHS.icons),
  samples: ofLibrary(PATHS.samples),
  fonts: ofLibrary(PATHS.fonts),
  fontFiles: ofLibrary(PATHS.fontFiles),
  fontFile: ofFile(PATHS.fontFile),
  images: ofLibrary(PATHS.images),
  image: ofFile(PATHS.image),
  preview: ofLibrary(PATHS.preview),
  history: ofLibrary(PATHS.history),
  snapshot: ofSnapshot(PATHS.snapshot),
  restoreHistory: ofSnapshot(PATHS.restoreHistory),
}
