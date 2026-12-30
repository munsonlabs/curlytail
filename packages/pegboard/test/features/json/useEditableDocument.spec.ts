import { nextTick, shallowRef } from 'vue'
import { describe, expect, it } from 'vite-plus/test'
import { useEditableDocument } from '@/features/json'

interface Card {
  id: string
  title?: string
}

/** A document kept in a ref, as an app keeps one behind v-model. */
function setup(check?: (next: Card) => string | undefined) {
  const doc = shallowRef<Card>({ id: 'card', title: 'One' })
  const editable = useEditableDocument({ current: () => doc.value, write: (next) => (doc.value = next), check })
  return { doc, ...editable }
}

describe('useEditableDocument', () => {
  it('shows the document as JSON, and follows it', async () => {
    const { text, apply } = setup()
    expect(JSON.parse(text.value)).toEqual({ id: 'card', title: 'One' })
    apply({ id: 'card', title: 'Two' })
    await nextTick()
    expect(JSON.parse(text.value).title).toBe('Two')
  })

  it('puts back what else a change changed as it’s undone, and changes it again as it’s redone', () => {
    const other = shallowRef<Card>({ id: 'other', title: 'Before' })
    const doc = shallowRef<Card>({ id: 'card', title: 'One' })
    const { apply, undo, redo } = useEditableDocument<Card, Card>({
      current: () => doc.value,
      write: (next) => (doc.value = next),
      putAside: (value) => (other.value = value),
    })
    const after = { id: 'other', title: 'After' }
    const before = other.value
    other.value = after
    apply({ id: 'card', title: 'Two' }, { aside: { before, after } })
    undo()
    expect([doc.value.title, other.value.title]).toEqual(['One', 'Before'])
    redo()
    expect([doc.value.title, other.value.title]).toEqual(['Two', 'After'])
  })

  it('undoes and redoes what the controls applied', () => {
    const { doc, apply, undo, redo } = setup()
    apply({ id: 'card', title: 'Two' })
    apply({ id: 'card', title: 'Three' })
    undo()
    expect(doc.value.title).toBe('Two')
    undo()
    expect(doc.value.title).toBe('One')
    redo()
    expect(doc.value.title).toBe('Two')
  })

  it('takes typed JSON that parses, and keeps the text as typed', async () => {
    const { doc, text, parseError, edit } = setup()
    const typed = '{"id":"card","title":"Typed"}'
    edit(typed)
    await nextTick()
    expect(doc.value.title).toBe('Typed')
    expect(text.value).toBe(typed)
    expect(parseError.value).toBe('')
  })

  it("says why typed JSON isn't taken, and leaves the document alone", () => {
    const { doc, parseError, edit } = setup((next) => (next.id !== 'card' ? 'The id stays the same' : undefined))
    edit('{"id":')
    expect(parseError.value).toBeTruthy()
    edit('{"id":"other"}')
    expect(parseError.value).toBe('The id stays the same')
    expect(doc.value.title).toBe('One')
  })

  it('undoes typing back to before it started', async () => {
    const { doc, edit, undo } = setup()
    edit('{"id":"card","title":"T"}')
    edit('{"id":"card","title":"Ty"}')
    await nextTick()
    undo()
    expect(doc.value.title).toBe('One')
  })
})
