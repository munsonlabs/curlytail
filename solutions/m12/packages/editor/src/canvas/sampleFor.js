import { matchDefinition } from '@curlytail/core/editing'

/** The data to draw a widget with: the first sample its `match` takes, else the first of them, else nothing. */
export const sampleFor = (widget, samples) => (widget && samples.find((sample) => matchDefinition(sample, [widget]))) ?? samples[0] ?? {}
