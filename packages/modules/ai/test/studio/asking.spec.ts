import { describe, expect, it, vi } from 'vite-plus/test'
import { effectScope, nextTick, ref } from 'vue'
import type { Definition } from '@curlytail/core'
import type { ApplyOptions } from '@curlytail/editor'
import { pageHeld } from '@curlytail/pegboard'
import type { AiCall } from '../../src/types/index'
import { createRunLog } from '../../src/studio/prompt/runLog'
import { useGenerated } from '../../src/studio/prompt/useGenerated'
import { useWidgetChange } from '../../src/studio/prompt/useWidgetChange'
import { kit, text, widget } from '../fixtures'

// An AI that answers only when the test says, and stops when it's stopped.
function waitingAi() {
  const asked: AbortSignal[] = []
  let answerWith: (answer: unknown) => void = () => {}
  const call: AiCall = (_request, options) =>
    new Promise((resolve, reject) => {
      asked.push(options!.signal!)
      options!.signal!.addEventListener('abort', () => reject(new Error('aborted')))
      answerWith = resolve
    })
  return { call, asked, answer: (answer: unknown) => answerWith(answer) }
}

const twoLines = [{ op: 'set', node: 'title', path: 'props.lines', value: 2 }]

describe('asking the AI from a page', () => {
  it('stops the model and lets the page go when the page goes mid-ask', async () => {
    const ai = waitingAi()
    const page = effectScope()
    const generated = page.run(() => useGenerated({ call: () => ai.call, log: createRunLog(), putBack: () => {} }))!
    const log = createRunLog()
    const asking = generated.ask(log.start({ mode: 'change', prompt: 'Bolder' }), {
      noAi: 'No AI',
      firstStep: 'Asking',
      request: () => ({}),
      check: () => ({ passed: true }),
      accept: () => ({}),
    })
    await vi.waitFor(() => expect(ai.asked).toHaveLength(1))
    await nextTick()
    expect(pageHeld.value).toBe(true)
    page.stop()
    await asking
    expect([ai.asked[0]!.aborted, pageHeld.value, log.entries[0]!.status]).toEqual([true, false, 'stopped'])
  })

  it('stops a change when another widget is opened while it asks, leaving that one as it was', async () => {
    const ai = waitingAi()
    const story = widget('story', 'story', [text('title', 'story.title')])
    const other = widget('other', 'story', [text('title', 'story.title')])
    const open = ref<Definition | undefined>(story)
    const apply = vi.fn()
    const log = createRunLog()
    const widgetChange = effectScope().run(() =>
      useWidgetChange({ kit: () => kit, definition: open, variant: ref(''), apply, call: () => ai.call, log }),
    )!
    const running = widgetChange.run('Let the title run to two lines')
    await vi.waitFor(() => expect(ai.asked).toHaveLength(1))
    open.value = other
    ai.answer({ edits: twoLines })
    await running
    expect(apply).not.toHaveBeenCalled()
    expect(log.entries[0]!.status).toBe('stopped')
  })

  it('flips a change waiting to before and after, only drawn, marks what it changed, and keeps it as answered', async () => {
    const story = widget('story', 'story', [{ id: 'title', type: 'Text', props: { text: 'Harbour reopens' } }])
    const open = ref<Definition | undefined>(story)
    const recorded: (ApplyOptions | undefined)[] = []
    const apply = (next: Definition, options?: ApplyOptions) => {
      recorded.push(options)
      open.value = next
    }
    const log = createRunLog()
    const change = effectScope().run(() =>
      useWidgetChange({ kit: () => kit, definition: open, variant: ref(''), apply, call: () => async () => ({ edits: twoLines }), log }),
    )!
    await change.run('Let the title run to two lines')
    const answered = open.value
    expect(change.review.value?.marked).toEqual(['title'])
    change.flip()
    expect([open.value, change.showing.value]).toEqual([story, 'before'])
    await change.keep()
    const drawn = { record: false, tell: false }
    expect([open.value, change.review.value, recorded]).toEqual([answered, undefined, [undefined, drawn, drawn]])
  })

  it('tells the app the widget before when a change shown before is discarded, with no step to undo', async () => {
    const story = widget('story', 'story', [{ id: 'title', type: 'Text', props: { text: 'Harbour reopens' } }])
    const open = ref<Definition | undefined>(story)
    const told: (ApplyOptions | undefined)[] = []
    const apply = (next: Definition, options?: ApplyOptions) => {
      if (options?.tell !== false) told.push(options)
      open.value = next
    }
    const change = effectScope().run(() =>
      useWidgetChange({
        kit: () => kit,
        definition: open,
        variant: ref(''),
        apply,
        call: () => async () => ({ edits: twoLines }),
        log: createRunLog(),
      }),
    )!
    await change.run('Let the title run to two lines')
    change.flip()
    change.discard()
    expect([open.value, change.showing.value, told]).toEqual([story, 'after', [undefined, { record: false }]])
  })
})

describe('following up on a change', () => {
  const story = widget('story', 'story', [{ id: 'title', type: 'Text', props: { text: 'Harbour reopens' } }])
  const bigger = [{ op: 'set', node: 'title', path: 'props.size', value: 'lg' }]

  function changing(answers: unknown[]) {
    const open = ref<Definition | undefined>(story)
    const asked: { turnBefore?: unknown }[] = []
    const call: AiCall = async (request) => (asked.push(request as { turnBefore?: unknown }), answers[asked.length - 1])
    const log = createRunLog()
    const change = effectScope().run(() =>
      useWidgetChange({ kit: () => kit, definition: open, variant: ref(''), apply: (next) => (open.value = next), call: () => call, log }),
    )!
    return { open, asked, log, change }
  }

  it('carries the turn before, what was asked and what it did, so “it” is what was just made', async () => {
    const { asked, change } = changing([{ edits: twoLines, note: 'Two lines.' }, { edits: bigger }])
    await change.run('Let the title run to two lines')
    await change.keep()
    await change.run('Make it bigger')
    expect(asked.map((request) => request.turnBefore)).toEqual([
      undefined,
      { prompt: 'Let the title run to two lines', answer: 'Two lines. 1 changed (title).' },
    ])
  })

  it('builds on a change still waiting, so Discard puts back the widget before both', async () => {
    const { open, log, change } = changing([{ edits: twoLines }, { edits: bigger }])
    await change.run('Let the title run to two lines')
    change.flip()
    await change.run('Make it bigger')
    expect(open.value!.root.children![0]!.props).toMatchObject({ lines: 2, size: 'lg' })
    expect(log.entries.map((entry) => entry.decision)).toEqual(['replaced', undefined])
    change.discard()
    expect(open.value).toEqual(story)
  })

  it('forgets a turn that was discarded', async () => {
    const { asked, change } = changing([{ edits: twoLines }, { edits: bigger }])
    await change.run('Let the title run to two lines')
    change.discard()
    await change.run('Make it bigger')
    expect(asked[1]!.turnBefore).toBeUndefined()
  })
})
