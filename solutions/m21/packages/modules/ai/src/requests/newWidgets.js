import { admit, matchDefinition, validateDefinition } from '@curlytail/core/editing'
import { describeKit, formatIssue } from '@curlytail/sdk/checks'
import { createWidgetsSchema } from './editSchema.js'

// Enough of the app's samples to show their shape, for `match`.
const MAX_SAMPLES = 20

const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value)

/**
 * What a model is sent for new widgets: the prompt, the kit described and its schema, some of the app's samples, the
 * library so far, and after the first try, `attempt`: the answer that didn't fit and why.
 */
export function newWidgetsRequest({ prompt, kit, samples, widgets, attempt }) {
  return {
    prompt,
    kit: describeKit(kit),
    schema: createWidgetsSchema(kit),
    samples: samples.slice(0, MAX_SAMPLES),
    library: widgets.map(({ id, name, match }) => ({ id, name, ...(match && { match }) })),
    ...(attempt !== undefined && { attempt }),
  }
}

// The samples that came back that are new: one the app has already, just as it is, adds nothing.
function newSamples(samples, added, sampleKey) {
  const held = new Map(samples.map((sample) => [sampleKey(sample), JSON.stringify(sample)]))
  return added.filter((sample) => held.get(sampleKey(sample)) !== JSON.stringify(sample))
}

function idIssues(list, widgets) {
  const taken = new Set(widgets.map((widget) => widget.id))
  return list.flatMap((widget) => {
    const twice = taken.has(widget.id)
    taken.add(widget.id)
    return twice ? [`"${widget.id}": another widget has this id`] : []
  })
}

// The kit's own checks, warnings aside, and a sample to draw it with.
function widgetIssues(kit, widget, drawable) {
  const refused = validateDefinition(kit, widget)
    .filter((issue) => issue.severity !== 'warning')
    .map((issue) => formatIssue(issue, { prefix: `"${widget.id}"` }))
  const previewed = drawable.some((data) => matchDefinition(data, [widget]))
  return previewed ? refused : [...refused, `"${widget.id}": no sample has data its match takes, so it has no preview: add one to "samples"`]
}

/**
 * An answer, `{ widgets, samples }`, held to the kit, the library's ids and the samples: each widget brought up to the
 * version the studio writes, as anything from outside it is, then checked. `{ passed: { next, added } }`, the widgets
 * and the new samples, or `{ issues }`, each a line.
 */
export function checkNewWidgets({ kit, widgets, samples, sampleKey }, { widgets: given, samples: sent = [] }) {
  if (!Array.isArray(given) || !given.length) return { issues: ['No widgets came back.'] }
  if (!Array.isArray(sent)) return { issues: ['"samples" must be a list.'] }
  if (!given.every(isRecord)) return { issues: ['Every widget is a JSON object: { "version", "id", "name", "root" }.'] }
  const next = given.map((widget) => admit(kit, widget, { check: false }).definition)
  const added = newSamples(samples, sent, sampleKey)
  const drawable = [...samples, ...added]
  const issues = [...idIssues(next, widgets), ...next.flatMap((widget) => widgetIssues(kit, widget, drawable))]
  return issues.length ? { issues } : { passed: { next, added } }
}
