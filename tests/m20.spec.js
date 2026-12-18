// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { createKit } from '@curlytail/core'
import { FORMATS, validateDefinition } from '@curlytail/core/editing'
import { describeKit, formatIssue } from '@curlytail/sdk/checks'
import { askUntilRight } from '@munsonlabs/ghostwriter/asking'
import { MAX_ATTEMPTS, askUntilItFits, checkNewWidgets, createWidgetsSchema, newWidgetsRequest } from '@curlytail/ai/requests'

const Swing = {
  type: 'Swing',
  label: 'Swing',
  props: {
    seats: { type: 'number', default: 0, accepts: ['number'] },
    party: { type: 'enum', default: 'red', options: ['red', 'blue'] },
    caption: { type: 'string', default: '', accepts: ['string'] },
  },
  component: { render: () => null },
}
const story = { id: 'story', fields: { title: { type: 'string' }, kind: { type: 'string' } }, setup: ({ data }) => data.value }
const kit = createKit({ id: 'votes', sources: [story], blocks: [Swing] })

const samples = [
  { id: 'rain', kind: 'weather', title: 'A wet weekend ahead' },
  { id: 'vote', kind: 'election', title: 'The count goes on' },
]
const sampleKey = (sample) => sample.id

const forecast = (type, { id = 'forecast', kind = 'weather' } = {}) => ({
  version: FORMATS.definition.write,
  id,
  name: 'Forecast',
  match: [{ path: 'kind', op: 'equals', value: kind }],
  root: { id: 'root', type: 'Stack', children: [{ id: 'headline', type, bind: { text: 'story.title' } }] },
})

// What the studio and a build both hold a widget to: the kit's own checks, warnings aside.
const kitCheck = (answer) => {
  const issues = validateDefinition(kit, answer)
    .filter((issue) => issue.severity !== 'warning')
    .map((issue) => formatIssue(issue))
  return issues.length ? { issues } : { passed: answer }
}

describe('milestone 20: asking until it fits', () => {
  it('asks again, told what was wrong with the last answer, until one passes', async () => {
    const asked = []
    const heard = []
    const answers = ['nine', '9']
    const result = await askUntilRight({
      ask: async (again, attempt) => (asked.push(again), answers[attempt]),
      check: (answer) => (/^\d+$/.test(answer) ? { passed: Number(answer) } : { issues: [`"${answer}" isn't a number`] }),
      retry: (answer, issues) => ({ answer, issues }),
      refused: (issues) => heard.push(issues),
    })
    expect(result).toEqual({ answer: '9', passed: 9 })
    expect(asked).toEqual([undefined, { answer: 'nine', issues: ['"nine" isn\'t a number'] }])
    expect(heard).toEqual([['"nine" isn\'t a number']])
  })

  it('gives up after its tries with why the last didn’t pass, and throws when asked to try no times at all', async () => {
    let tried = 0
    const result = await askUntilRight({ ask: async () => ++tried, check: (answer) => ({ issues: `try ${answer} won't do` }), retry: () => undefined, tries: 2 })
    expect([result, tried]).toEqual([{ issues: "try 2 won't do" }, 2])
    await expect(askUntilRight({ ask: async () => 1, check: () => ({ passed: 1 }), retry: () => undefined, tries: 0 })).rejects.toThrow('[ghostwriter]')
  })

  it('gives Curlytail’s loop three tries, each said as a step, the next told what the kit found wrong', async () => {
    const asked = []
    const steps = []
    const answers = [forecast('Marquee'), forecast('Text')]
    const result = await askUntilItFits({
      asking: 'Writing the widget',
      ask: async (attempt) => (asked.push(attempt), answers[asked.length - 1]),
      check: kitCheck,
      onStep: (step) => steps.push(step),
    })
    expect(MAX_ATTEMPTS).toBe(3)
    expect(result).toEqual({ answer: answers[1], passed: answers[1] })
    expect(asked[1]).toEqual({ answer: answers[0], issues: [expect.stringContaining('Marquee')] })
    expect(steps).toEqual(['Writing the widget', expect.stringMatching(/^Didn’t fit: .*Marquee/), 'Asking again (2 of 3)'])
  })

  it('stops after three tries of an answer that never fits, with what was still wrong', async () => {
    let tries = 0
    const result = await askUntilItFits({ asking: 'Writing', ask: async () => (tries++, forecast('Marquee')), check: kitCheck })
    expect(tries).toBe(MAX_ATTEMPTS)
    expect(result).toEqual({ issues: [expect.stringContaining('Marquee')] })
  })
})

describe('milestone 20: the kit, said to a model', () => {
  it('describes each of the kit’s blocks with its props, in a fixed order, and its sources with their fields', () => {
    const described = describeKit(kit)
    const types = described.blocks.map((block) => block.type)
    expect(types).toEqual(Object.keys(kit.blocks).sort())
    expect(described.blocks.find((block) => block.type === 'Swing').props).toEqual({
      caption: { type: 'string', default: '', accepts: ['string'] },
      party: { type: 'enum', default: 'red', options: ['red', 'blue'] },
      seats: { type: 'number', default: 0, accepts: ['number'] },
    })
    const source = described.sources.find((each) => each.id === 'story')
    expect(Object.keys(source.fields)).toEqual(['kind', 'title'])
  })

  it('says a problem as a line: where it is, then what’s wrong', () => {
    expect(formatIssue({ message: 'Unknown block "Marquee"', nodeId: 'odd', variant: 'wide' }, { prefix: '"card"', severity: true })).toBe(
      '"card" error (variant wide) #odd: Unknown block "Marquee"',
    )
    expect(formatIssue({ message: 'No root' })).toBe('No root')
  })

  it('makes the schema of an answer from the kit: only its blocks, each with only its own props', () => {
    const schema = createWidgetsSchema(kit)
    expect(schema.items.required).toEqual(['id', 'name', 'root'])
    const nodes = schema.$defs.node.anyOf.filter((node) => node.properties.type.const)
    expect(nodes.map((node) => node.properties.type.const)).toEqual(Object.keys(kit.blocks).sort())
    const swing = nodes.find((node) => node.properties.type.const === 'Swing')
    expect(Object.keys(swing.properties.props.properties).sort()).toEqual(['caption', 'party', 'seats'])
    expect(swing.properties.props.additionalProperties).toBe(false)
    expect(swing.properties.props.properties.party).toEqual({ enum: ['red', 'blue'] })
    expect(Object.keys(swing.properties.bind.properties)).toEqual(expect.arrayContaining(['caption', 'seats']))
    expect(Object.keys(swing.properties.bind.properties)).not.toContain('party')
  })

  it('binds only to the kit’s sources and the paths every widget can read', () => {
    const reads = (path) => new RegExp(createWidgetsSchema(kit).$defs.valuePath.pattern).test(path)
    expect([reads('story.title'), reads('item.title'), reads('state.open'), reads('weather.title')]).toEqual([true, true, true, false])
  })
})

describe('milestone 20: new widgets held to the kit', () => {
  const asked = { kit, widgets: [], samples, sampleKey }

  it('sends a model the prompt, the kit and its schema, the samples, the library, and after a try what was wrong with it', () => {
    const library = [forecast('Text', { id: 'card' })]
    const request = newWidgetsRequest({ prompt: 'A forecast', ...asked, widgets: library })
    expect(request).toEqual(
      expect.objectContaining({ prompt: 'A forecast', kit: describeKit(kit), schema: createWidgetsSchema(kit), samples, library: [expect.objectContaining({ id: 'card' })] }),
    )
    expect(request.attempt).toBeUndefined()
    const attempt = { answer: { widgets: [] }, issues: ['No widgets came back.'] }
    expect(newWidgetsRequest({ prompt: 'A forecast', ...asked, attempt }).attempt).toEqual(attempt)
  })

  it('passes an answer that fits, each widget at the version the studio writes, with the samples it adds', () => {
    const election = { id: 'recount', kind: 'recount', title: 'Recount ordered' }
    const checked = checkNewWidgets(asked, { widgets: [forecast('Text'), forecast('Text', { id: 'recount', kind: 'recount' })], samples: [samples[0], election] })
    expect(checked.passed.next.map((widget) => [widget.id, widget.version])).toEqual([
      ['forecast', FORMATS.definition.write],
      ['recount', FORMATS.definition.write],
    ])
    expect(checked.passed.added).toEqual([election])
  })

  it('refuses no widgets, a block the kit hasn’t got, an id the library has, and a widget no sample draws, each a line naming it', () => {
    expect(checkNewWidgets(asked, { widgets: [] }).issues).toEqual([expect.any(String)])
    expect(checkNewWidgets(asked, { widgets: [forecast('Marquee')] }).issues).toEqual([expect.stringMatching(/^"forecast".*Unknown block "Marquee"/)])
    const taken = checkNewWidgets({ ...asked, widgets: [forecast('Text', { kind: 'election' })] }, { widgets: [forecast('Text')] })
    expect(taken.issues).toEqual([expect.stringMatching(/^"forecast".*another widget has this id/)])
    const unseen = checkNewWidgets(asked, { widgets: [forecast('Text', { kind: 'sport' })] })
    expect(unseen.issues).toEqual([expect.stringMatching(/^"forecast".*"samples"/)])
  })

  it('puts it together: a model told what didn’t fit puts it right, and what’s kept is what passed', async () => {
    const requests = []
    const model = async (request) => {
      requests.push(request)
      const told = request.attempt?.issues.join(' ') ?? ''
      return { widgets: [forecast(told.includes('Marquee') ? 'Text' : 'Marquee')] }
    }
    const result = await askUntilItFits({
      asking: 'Writing the widgets',
      ask: (attempt) => model(newWidgetsRequest({ prompt: 'A forecast card', ...asked, attempt })),
      check: (answer) => checkNewWidgets(asked, answer),
    })
    expect(requests).toHaveLength(2)
    expect(requests[1].attempt.answer.widgets[0].root.children[0].type).toBe('Marquee')
    expect(result.passed.next[0].root.children[0].type).toBe('Text')
  })
})
