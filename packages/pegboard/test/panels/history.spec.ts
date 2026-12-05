import { describe, expect, it, vi } from 'vite-plus/test'
import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick, ref } from 'vue'
import UndoHistory from '@/components/panels/UndoHistory/UndoHistory.vue'
import { undoControls } from '@/utils/undoControls'
import { useHistory } from '@/composables/useHistory'

function cardsWithHistory(options?: Parameters<typeof useHistory>[0]) {
  const cards = ref<string[]>([])
  const history = useHistory(options)
  const add = (name: string) => {
    const before = cards.value
    const after = [...before, name]
    cards.value = after
    history.record(`Add ${name}`, { undo: () => (cards.value = before), redo: () => (cards.value = after) })
  }
  return { cards, history, add }
}

describe('useHistory', () => {
  it('undoes and redoes its steps in turn, and says when each can', () => {
    const { cards, history, add } = cardsWithHistory()
    expect([history.canUndo.value, history.canRedo.value]).toEqual([false, false])
    add('A')
    add('B')
    history.undo()
    expect(cards.value).toEqual(['A'])
    expect([history.position.value, history.canUndo.value, history.canRedo.value]).toEqual([1, true, true])
    history.redo()
    history.redo()
    expect([cards.value, history.position.value]).toEqual([['A', 'B'], 2])
  })

  it('goes to any step, undoing or redoing each between, and drops those undone when a change is made', () => {
    const { cards, history, add } = cardsWithHistory()
    add('A')
    add('B')
    add('C')
    history.goTo(0)
    expect(cards.value).toEqual([])
    history.goTo(2)
    expect(cards.value).toEqual(['A', 'B'])
    add('D')
    expect(history.steps.value.map((step) => step.label)).toEqual(['Add A', 'Add B', 'Add D'])
    expect(history.canRedo.value).toBe(false)
  })

  it('keeps only the last steps, up to its limit, and forgets them all when cleared', () => {
    const { cards, history, add } = cardsWithHistory({ limit: 2 })
    add('A')
    add('B')
    add('C')
    expect(history.steps.value.map((step) => step.label)).toEqual(['Add B', 'Add C'])
    history.goTo(0)
    expect(cards.value).toEqual(['A'])
    history.clear()
    expect([history.steps.value, history.position.value, cards.value]).toEqual([[], 0, ['A']])
  })

  it('is what undoControls takes', () => {
    const { cards, history, add } = cardsWithHistory()
    const controls = undoControls(history)
    add('A')
    expect(controls.buttons.value.map((button) => button.disabled)).toEqual([false, true])
    controls.menu.value[0].onSelect!()
    expect(cards.value).toEqual([])
    expect(controls.buttons.value.map((button) => button.disabled)).toEqual([true, false])
  })
})

describe('UndoHistory', () => {
  const rowsOf = (wrapper: VueWrapper) =>
    wrapper.findAll('button').map((row) => [row.find('.undo-history-label').text(), row.attributes('aria-current') ?? row.attributes('data-state')])

  it('lists where it started and each step, the current marked and those undone dimmed', async () => {
    const { history, add } = cardsWithHistory()
    add('A')
    add('B')
    history.undo()
    const wrapper = mount(UndoHistory, { props: { history, startLabel: 'Opened' } })
    expect(rowsOf(wrapper)).toEqual([
      ['Opened', 'done'],
      ['Add A', 'step'],
      ['Add B', 'undone'],
    ])
  })

  it('goes to a step picked, and moves along the list with the arrows, Home and End', async () => {
    const { cards, history, add } = cardsWithHistory()
    add('A')
    add('B')
    const wrapper = mount(UndoHistory, { props: { history }, attachTo: document.body })
    const rows = () => wrapper.findAll('button')
    expect(rows().map((row) => row.attributes('tabindex'))).toEqual(['-1', '-1', '0'])

    await rows()[0].trigger('click')
    expect(cards.value).toEqual([])
    await nextTick()
    expect(rows()[0].attributes('aria-current')).toBe('step')

    await rows()[0].trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(rows()[1].element)
    await rows()[1].trigger('keydown', { key: 'End' })
    expect(document.activeElement).toBe(rows()[2].element)
    expect(rows().map((row) => row.attributes('tabindex'))).toEqual(['-1', '-1', '0'])
    wrapper.unmount()
  })
})

describe('undoControls', () => {
  it('offers undo and redo as keys, menu items and buttons, each only when there’s something to do', () => {
    const canUndo = ref(true)
    const undo = vi.fn()
    const controls = undoControls({ undo, redo: vi.fn(), canUndo, canRedo: () => false })
    expect(controls.shortcuts.map((shortcut) => [shortcut.label, shortcut.when!()])).toEqual([
      ['Undo', true],
      ['Redo', false],
    ])
    expect(controls.menu.value.map((item) => item.disabled)).toEqual([false, true])
    canUndo.value = false
    expect(controls.buttons.value[0].disabled).toBe(true)
    controls.menu.value[0].onSelect!()
    expect(undo).toHaveBeenCalledOnce()
  })
})
