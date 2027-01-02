import { extendKit } from '@curlytail/core'
import type { Kit } from '@curlytail/core'
import { isRecord } from '@curlytail/core/definitions'
import { APP_ID } from './appId'
import type { StudioEntry, StudioEntryWebview, StudioEntryWebviewSpec } from './types/index'

export type { StudioEntry, StudioEntryWebview } from './types/index'
export { type Webview, defineWebview } from '@curlytail/sdk/api'

const KEYS = [
  'id',
  'name',
  'kit',
  'samples',
  'widgets',
  'layouts',
  'context',
  'sampleKey',
  'sampleType',
  'inspector',
  'webviews',
  'samplesFrom',
  'previewFiles',
  'branding',
  'ai',
]
const BRANDING_KEYS = ['name', 'logo', 'paw']
const WEBVIEW_KEYS = ['id', 'name', 'description', 'icon', 'sources', 'blocks', 'samples', 'widgets', 'layouts', 'parts', 'context', 'ai']
const LISTS = ['samples', 'widgets', 'layouts'] as const

const isKit = (kit: unknown) => isRecord(kit) && isRecord(kit.blocks) && isRecord(kit.sources)

function appProblem(app: unknown): string | undefined {
  if (!isRecord(app)) return 'give it the app: { id, name, kit, samples, widgets }'
  const unknown = Object.keys(app).find((key) => !KEYS.includes(key))
  if (unknown) return `the app has no "${unknown}": it's { ${KEYS.join(', ')} }`
  if (typeof app.id !== 'string' || !APP_ID.test(app.id)) return 'the app needs an id, in lowercase letters, digits and dashes (stories)'
  if (app.name !== undefined && typeof app.name !== 'string') return "the app's name is a string"
  if (!isKit(app.kit)) return 'the app needs its kit, made with createKit'
  if (app.context !== undefined && !isRecord(app.context)) return "the app's context is what its widgets read of the app: { subscriber: false }"
  if (app.sampleKey !== undefined && typeof app.sampleKey !== 'function')
    return "the app's sampleKey is a function, a sample's key: (story) => story.id"
  if (app.sampleType !== undefined && typeof app.sampleType !== 'function')
    return "the app's sampleType is a function, what kind of sample it is: (story) => story.type"
  if (app.samplesFrom !== undefined && typeof app.samplesFrom !== 'function')
    return "the app's samplesFrom is a function, a feed's samples from its JSON: (json) => json.items"
  if (app.previewFiles !== undefined && typeof app.previewFiles !== 'function')
    return "the app's previewFiles is a function, the files its page reads from a library's samples: ({ library, samples }) => ({ ... })"
  if (app.branding !== undefined) {
    const problem = brandingProblem(app.branding)
    if (problem) return problem
  }
  const list = LISTS.find((key) => app[key] !== undefined && !Array.isArray(app[key]))
  if (list) return `the app's ${list} is a list`
  if (app.webviews !== undefined) return webviewsProblem(app.webviews)
  return undefined
}

// What a studio calls itself and draws as its marks, where its settings say none: `{ name, logo, paw }`, each text.
function brandingProblem(branding: unknown): string | undefined {
  if (!isRecord(branding)) return "the app's branding is its name and marks: { name, logo, paw }"
  const unknown = Object.keys(branding).find((key) => !BRANDING_KEYS.includes(key))
  if (unknown) return `the app's branding has no "${unknown}": it's { ${BRANDING_KEYS.join(', ')} }`
  const notText = BRANDING_KEYS.find((key) => branding[key] !== undefined && typeof branding[key] !== 'string')
  if (notText) return `the app's branding's ${notText} is text`
  return undefined
}

// Each a whole page the app opens, edited in each library as a library of its own: `{ ...defineWebview(…), name }`.
// Checked here as the build writes each one's kit. `inspector` and `ai` are each their own module's to check.
function webviewsProblem(webviews: unknown): string | undefined {
  if (!Array.isArray(webviews)) return "the app's webviews are a list: [{ ...defineWebview({ id, parts }), name, widgets }]"
  const ids = new Set<string>()
  for (const webview of webviews as unknown[]) {
    if (!isRecord(webview) || typeof webview.id !== 'string' || !APP_ID.test(webview.id))
      return 'each webview needs an id, in lowercase letters, digits and dashes (story-page)'
    const unknown = Object.keys(webview).find((key) => !WEBVIEW_KEYS.includes(key))
    if (unknown) return `the ${webview.id} webview has no "${unknown}": it's { ${WEBVIEW_KEYS.join(', ')} }`
    if (ids.has(webview.id)) return `two webviews are called ${webview.id}`
    const notList = (['sources', 'blocks'] as const).find((key) => webview[key] !== undefined && !Array.isArray(webview[key]))
    if (notList) return `the ${webview.id} webview's ${notList} are a list, what its page adds to the app's kit`
    if (!isRecord(webview.parts)) return `the ${webview.id} webview's parts are its page's widgets by name: { header: 'story-header' }`
    ids.add(webview.id)
  }
  return undefined
}

// A webview's page draws with the app's kit and what it adds, as `useWebview` makes it on the page.
const drawnWith = (kit: Kit, webview: StudioEntryWebviewSpec): StudioEntryWebview => ({
  ...webview,
  kit: webview.sources || webview.blocks ? extendKit(kit, { sources: webview.sources, blocks: webview.blocks }) : kit,
})

// It imports core, which a studio entry shares with the studio rather than bundling, and the rule for an app's id.
export function defineStudioEntry<T extends StudioEntry>(app: T): Omit<T, 'webviews'> & { name: string; webviews?: StudioEntryWebview[] } {
  const problem = appProblem(app)
  if (problem) throw new Error(`[curlytail] defineStudioEntry: ${problem}.`)
  return { ...app, name: app.name ?? app.id, ...(app.webviews && { webviews: app.webviews.map((webview) => drawnWith(app.kit, webview)) }) }
}
