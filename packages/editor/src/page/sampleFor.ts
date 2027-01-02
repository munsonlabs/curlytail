import type { Definition } from '@curlytail/core'
import { matchDefinition } from '@curlytail/core/definitions'

export const sampleFor = (samples: readonly unknown[], definition: Definition): unknown =>
  definition.kind === 'component' ? (samples[0] ?? {}) : samples.find((sample) => matchDefinition(sample, [definition]))
