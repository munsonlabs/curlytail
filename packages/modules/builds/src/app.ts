import { APP_ID } from './appId'
import type { App } from './types/index'

export type { App } from './types/index'

const KEYS = ['id', 'name', 'kit', 'samples', 'widgets']
const LISTS = ['samples', 'widgets'] as const

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const isKit = (kit: unknown) => isObject(kit) && isObject(kit.blocks) && isObject(kit.sources)

function appProblem(app: unknown): string | undefined {
  if (!isObject(app)) return 'give it the app: { id, name, kit, samples, widgets }'
  const unknown = Object.keys(app).find((key) => !KEYS.includes(key))
  if (unknown) return `the app has no "${unknown}": it's { ${KEYS.join(', ')} }`
  if (typeof app.id !== 'string' || !APP_ID.test(app.id)) return 'the app needs an id, in lowercase letters, digits and dashes (stories)'
  if (app.name !== undefined && typeof app.name !== 'string') return "the app's name is a string"
  if (!isKit(app.kit)) return 'the app needs its kit, made with createKit'
  const list = LISTS.find((key) => app[key] !== undefined && !Array.isArray(app[key]))
  if (list) return `the app's ${list} is a list`
  return undefined
}

// It imports nothing but the rule for an app's id, so a studio entry built with it carries these few lines and no more.
export function defineApp<T extends App>(app: T): T & { name: string } {
  const problem = appProblem(app)
  if (problem) throw new Error(`[curlytail] defineApp: ${problem}.`)
  return { ...app, name: app.name ?? app.id }
}
