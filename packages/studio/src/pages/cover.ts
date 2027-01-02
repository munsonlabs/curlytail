import type { Definition, IconSet, TokenValues } from '@curlytail/core'
import { matchDefinition } from '@curlytail/core/definitions'
import type { LibrarySummary } from '@curlytail/sdk/api'
import type { LibraryCover } from '../types'

export function coverOf({ drafts, samples, look }: LibrarySummary, appSamples: readonly unknown[] = []): LibraryCover | undefined {
  const definitions = drafts as Definition[]
  const drawnOn = samples.length ? samples : appSamples
  const definition = definitions.find((widget) => widget.kind !== 'component' && drawnOn.some((data) => matchDefinition(data, [widget])))
  if (!definition) return undefined
  const data = drawnOn.find((sample) => matchDefinition(sample, [definition]))
  return { definition, definitions, data, look: { vars: look.vars as TokenValues, icons: look.icons as IconSet } }
}
