import { describe, expect, it } from 'vite-plus/test'
import { ref } from 'vue'
import type { Definition } from '@curlytail/core'
import { createRunLog } from '../../src/studio/prompt/runLog'
import { useNewWidgets } from '../../src/studio/prompt/useNewWidgets'
import { kit, text, widget } from '../fixtures'

const sampleKey = (sample: unknown) => (sample as { id: string }).id
const fromFeed = [{ id: 'f1', type: 'seat', name: 'Leeds' }]
const kitKinds = [{ id: 'k1', type: 'quote', text: 'Words matter' }]

function newWidgetsWith(answer: unknown) {
  let samples: readonly unknown[] = fromFeed
  const widgets = ref<readonly Definition[]>([widget('seat', 'seat', [text('name', 'name')])])
  const asking = useNewWidgets({
    kit: () => kit,
    samples: () => samples,
    sampleKey,
    setSamples: (list) => (samples = list),
    widgets,
    setWidgets: (list) => (widgets.value = list),
    look: { vars: () => ({}), setVars: () => {} },
    kitSamples: () => kitKinds,
    call: () => async () => answer,
    log: createRunLog(),
  })
  return { asking, widgets, samples: () => samples }
}

describe('new widgets asked for from the prompt', () => {
  it('discarded, leave the samples as they were, with none of the kit’s kinds they were built for', async () => {
    const quote = widget('quote', 'quote', [{ id: 'words', type: 'Text', props: { text: 'A quote' } }])
    const { asking, widgets, samples } = newWidgetsWith({ widgets: [quote], samples: [] })
    await asking.run('A quote card', { cover: 'kit' })
    expect(widgets.value.map((each) => each.id)).toEqual(['seat', 'quote'])
    expect(samples()).toEqual([...fromFeed, ...kitKinds])
    asking.discard()
    expect(widgets.value.map((each) => each.id)).toEqual(['seat'])
    expect(samples()).toEqual(fromFeed)
  })
})
