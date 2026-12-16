import { LIBRARY_ID } from '@curlytail/sdk/api'
import type { ServerModule } from '../types/index'
import { isObject, isWebAddress } from './values'

const BRANDING_TEXT: Record<string, number> = { name: 60, heading: 120, line: 240 }
const MOST_BRANDING_SVG = 50_000
// What older settings files may have: nothing here sets or reads it, and a file that has it reads as though it hadn't.
const RETIRED_BRANDING = ['sites']

const isSvg = (value: unknown): value is string => typeof value === 'string' && /^\s*<svg[\s>]/i.test(value)

function brandingPartProblem(key: string, value: unknown): string | undefined {
  if (key in BRANDING_TEXT)
    return typeof value === 'string' && value.length <= BRANDING_TEXT[key]
      ? undefined
      : `The ${key} is text, at most ${BRANDING_TEXT[key]} characters.`
  if (key === 'logo' || key === 'paw') {
    if (value !== '' && !isSvg(value)) return `The ${key} is an SVG.`
    return value.length > MOST_BRANDING_SVG ? `The ${key} is over ${MOST_BRANDING_SVG / 1000} KB.` : undefined
  }
  if (key === 'accent') return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? undefined : 'The accent is a colour, like #07866b.'
  return `"${key}" isn’t part of the branding.`
}

// Its SVGs are kept as they're sent, and cleaned where they're drawn, where there's a DOM.
function brandingProblem(branding: unknown): string | undefined {
  if (!isObject(branding)) return 'Branding is { name, heading, line, logo, paw, accent }.'
  for (const [key, value] of Object.entries(branding)) {
    const problem = brandingPartProblem(key, value)
    if (problem) return problem
  }
}

function addressesProblem(addresses: unknown): string | undefined {
  if (!isObject(addresses)) return 'Addresses are names to web addresses.'
  for (const [name, url] of Object.entries(addresses)) {
    if (!LIBRARY_ID.test(name)) return `"${name}" isn’t a name an address can have: lowercase letters, digits and dashes.`
    if (!isWebAddress(url)) return `The address for "${name}" is an http(s) one.`
  }
}

const SETTINGS: Record<string, (value: unknown) => string | undefined> = { addresses: addressesProblem, branding: brandingProblem }

export function withoutRetired<Given>(settings: Given): Given {
  if (!isObject(settings) || !isObject(settings.branding)) return settings
  const branding = Object.fromEntries(Object.entries(settings.branding).filter(([key]) => !RETIRED_BRANDING.includes(key)))
  return { ...settings, branding }
}

export function settingsProblem(settings: unknown, modules: readonly ServerModule[] = []): string | undefined {
  if (!isObject(settings)) return 'Send { settings: { addresses, branding } }.'
  for (const [key, value] of Object.entries(settings)) {
    const module = modules.find((each) => each.name === key)
    const problem = SETTINGS[key] ? SETTINGS[key](value) : module ? module.settingsProblem?.(value) : `"${key}" isn’t a setting.`
    if (problem) return problem
  }
}
