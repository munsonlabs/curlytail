import type { App } from './types/index'

export type { App, AppWebview } from './types/index'

const APP_ID = /^[a-z0-9][a-z0-9-]{0,62}$/
const KEYS = [
  'id',
  'name',
  'kit',
  'samples',
  'widgets',
  'layouts',
  'context',
  'sampleKey',
  'inspector',
  'webviews',
  'samplesFrom',
  'previewFiles',
  'branding',
  'ai',
]
const BRANDING_KEYS = ['name', 'logo', 'paw']
const AI_KEYS = ['guide', 'suggestions']
const WEBVIEW_KEYS = ['id', 'name', 'description', 'icon', 'kit', 'samples', 'widgets', 'layouts', 'parts', 'context']
const LISTS = ['samples', 'widgets', 'layouts'] as const

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const isKit = (kit: unknown) => isObject(kit) && isObject(kit.blocks) && isObject(kit.sources)

function appProblem(app: unknown): string | undefined {
  if (!isObject(app)) return 'give it the app: { id, name, kit, samples, widgets }'
  const unknown = Object.keys(app).find((key) => !KEYS.includes(key))
  if (unknown) return `the app has no "${unknown}": it's { ${KEYS.join(', ')} }`
  if (typeof app.id !== 'string' || !APP_ID.test(app.id)) return 'the app needs an id, in lowercase letters, digits and dashes (stories)'
  if (app.name !== undefined && typeof app.name !== 'string') return "the app's name is a string"
  if (!isKit(app.kit)) return 'the app needs its kit, made with createKit'
  if (app.inspector !== undefined && !isObject(app.inspector)) return "the app's inspector is its options for visual editing: { fieldHints }"
  if (app.context !== undefined && !isObject(app.context)) return "the app's context is what its widgets read of the app: { subscriber: false }"
  if (app.sampleKey !== undefined && typeof app.sampleKey !== 'function')
    return "the app's sampleKey is a function, a sample's key: (story) => story.id"
  if (app.samplesFrom !== undefined && typeof app.samplesFrom !== 'function')
    return "the app's samplesFrom is a function, a feed's samples from its JSON: (json) => json.items"
  if (app.previewFiles !== undefined && typeof app.previewFiles !== 'function')
    return "the app's previewFiles is a function, the files its page reads from a library's samples: ({ library, samples }) => ({ ... })"
  if (app.branding !== undefined) {
    const problem = brandingProblem(app.branding)
    if (problem) return problem
  }
  if (app.ai !== undefined) {
    const problem = aiProblem(app.ai)
    if (problem) return problem
  }
  const list = LISTS.find((key) => app[key] !== undefined && !Array.isArray(app[key]))
  if (list) return `the app's ${list} is a list`
  if (app.webviews !== undefined) return webviewsProblem(app.webviews)
  return undefined
}

// What a studio calls itself and draws as its marks, where its settings say none: `{ name, logo, paw }`, each text.
function brandingProblem(branding: unknown): string | undefined {
  if (!isObject(branding)) return "the app's branding is its name and marks: { name, logo, paw }"
  const unknown = Object.keys(branding).find((key) => !BRANDING_KEYS.includes(key))
  if (unknown) return `the app's branding has no "${unknown}": it's { ${BRANDING_KEYS.join(', ')} }`
  const notText = BRANDING_KEYS.find((key) => branding[key] !== undefined && typeof branding[key] !== 'string')
  if (notText) return `the app's branding's ${notText} is text`
  return undefined
}

const isSuggestion = (each: unknown) =>
  isObject(each) && typeof each.id === 'string' && typeof each.title === 'string' && typeof each.prompt === 'string'

// The app's words for the AI: `guide`, its examples for the rules by name (`{ bindPath: 'story.title' }`), and
// `suggestions`, what its ask boxes offer to start from.
function aiProblem(ai: unknown): string | undefined {
  if (!isObject(ai)) return "the app's ai is its words for the AI: { guide, suggestions }"
  const unknown = Object.keys(ai).find((key) => !AI_KEYS.includes(key))
  if (unknown) return `the app's ai has no "${unknown}": it's { ${AI_KEYS.join(', ')} }`
  if (ai.suggestions !== undefined && !(Array.isArray(ai.suggestions) && ai.suggestions.every(isSuggestion)))
    return "the app's ai.suggestions are a list, each { id, title, prompt }"
  const { guide } = ai
  if (guide === undefined) return undefined
  if (!isObject(guide)) return "the app's ai.guide is its examples for the AI by name: { bindPath: 'story.title' }"
  const notText = Object.keys(guide).find((name) => typeof guide[name] !== 'string')
  if (notText) return `the app's ai.guide's ${notText} is text`
  return undefined
}

// Each a whole page the app opens, edited in each library as a library of its own: `{ id, name, kit, widgets, parts }`.
function webviewsProblem(webviews: unknown): string | undefined {
  if (!Array.isArray(webviews)) return "the app's webviews are a list: [{ id, name, kit, widgets, parts }]"
  const ids = new Set<string>()
  for (const webview of webviews as unknown[]) {
    if (!isObject(webview) || typeof webview.id !== 'string' || !APP_ID.test(webview.id))
      return 'each webview needs an id, in lowercase letters, digits and dashes (story-page)'
    const unknown = Object.keys(webview).find((key) => !WEBVIEW_KEYS.includes(key))
    if (unknown) return `the ${webview.id} webview has no "${unknown}": it's { ${WEBVIEW_KEYS.join(', ')} }`
    if (ids.has(webview.id)) return `two webviews are called ${webview.id}`
    if (!isKit(webview.kit)) return `the ${webview.id} webview needs its kit, made with createKit`
    if (webview.parts !== undefined && !isObject(webview.parts))
      return `the ${webview.id} webview's parts are its page's widgets by name: { header: 'story-header' }`
    ids.add(webview.id)
  }
  return undefined
}

// It imports nothing, so a studio entry built with it carries these few lines and no more.
export function defineApp<T extends App>(app: T): T & { name: string } {
  const problem = appProblem(app)
  if (problem) throw new Error(`[curlytail] defineApp: ${problem}.`)
  return { ...app, name: app.name ?? app.id }
}
