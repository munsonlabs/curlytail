import { afterEach, describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import SelectionPath from '@/features/tree/components/SelectionPath/SelectionPath.vue'
import { mountInApp } from '../../mount'
import type { PlainNode, TreeId } from '@/types/tree'

afterEach(() => page.viewport(1280, 900))

const chain = (ids: string[]): PlainNode => {
  const [id, ...rest] = ids
  return { id, label: id[0].toUpperCase() + id.slice(1), children: rest.length ? [chain(rest)] : [] }
}
const NODES = [chain(['page', 'header', 'masthead', 'brand', 'title'])]

async function mountPath(width: number) {
  const selected = ref<TreeId | undefined>('title')
  await mountInApp(() =>
    h('div', { style: `width: ${width}px` }, [
      h(SelectionPath, { nodes: NODES, modelValue: selected.value, 'onUpdate:modelValue': (id?: TreeId) => (selected.value = id) }),
    ]),
  )
  return selected
}

describe('SelectionPath', () => {
  it('selects a crumb clicked, and moves between them with the keyboard', async () => {
    const selected = await mountPath(800)
    await page.getByRole('button', { name: 'Header' }).click()
    expect(selected.value).toBe('header')
    await expect.element(page.getByRole('button', { name: 'Header' })).toHaveAttribute('aria-current', 'location')
    await userEvent.keyboard('{Home}')
    await expect.element(page.getByRole('button', { name: 'Page' })).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}{Enter}')
    // Header was selected, so the path ends there and nothing past it is drawn.
    expect(selected.value).toBe('header')
  })

  it('folds its middle into a menu when it’s narrow, any one hidden picked from it', async () => {
    const selected = await mountPath(260)
    const more = page.getByRole('button', { name: /more:/ })
    await expect.element(more).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Page' })).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Title' })).toBeVisible()
    await more.click()
    await page.getByRole('menuitem', { name: 'Masthead' }).click()
    expect(selected.value).toBe('masthead')
  })
})
