import type { AskProgress } from '@munsonlabs/ghostwriter'

// How far an answer has got, as the sentences a studio shows while it waits: a step only when it's changed, so the
// stream of a model's answer (many small pieces) becomes a few lines.

export type Progress = (fields: { step: string }) => void
export type Step = (step: string) => void

export function stepper(progress: Progress = () => {}): Step {
  let last: string | undefined
  return (step) => {
    if (step && step !== last) progress({ step: (last = step) })
  }
}

// Names of the widgets in an answer written so far: each widget's "id" and "name" sit side by side, a node's don't.
export function widgetNames(written: string): string[] {
  const pairs = written.matchAll(/"id"\s*:\s*"[^"]*"\s*,\s*"name"\s*:\s*"((?:[^"\\]|\\.)*)"|"name"\s*:\s*"((?:[^"\\]|\\.)*)"\s*,\s*"id"/g)
  return [...pairs].map((found) => JSON.parse(`"${found[1] ?? found[2]}"`) as string)
}

function widgetsStep(written: string): string {
  if (/"note"\s*:/.test(written)) return 'Finishing'
  if (/"theme"\s*:/.test(written)) return 'Setting the library’s look'
  if (/"samples"\s*:\s*\[\s*\{/.test(written)) return 'Adding samples for them'
  const names = widgetNames(written)
  return names.length ? `Writing ${names.join(', ')}` : 'Writing the widgets'
}

const modelSteps = (step: Step, writing: (written: string) => string) => (heard: AskProgress) =>
  step(heard.stage === 'thinking' ? 'Thinking it through' : writing(heard.written ?? ''))

// An answer with whole widgets: their names as each is begun, then samples, the look, the note.
export const widgetSteps = (step: Step) => modelSteps(step, widgetsStep)

// An answer that's one thing, written as `sentence` says.
export const oneSteps = (step: Step, sentence: string) => modelSteps(step, () => sentence)
