import type { Definition } from '@curlytail/core'
import { matchDefinition } from '@curlytail/core/editing'

/** The first sample the widget's match takes, else the first of them, else nothing. */
export const sampleFor = (widget: Definition | undefined, samples: readonly unknown[]): unknown =>
  (widget && samples.find((sample) => matchDefinition(sample, [widget]))) ?? samples[0] ?? {}
