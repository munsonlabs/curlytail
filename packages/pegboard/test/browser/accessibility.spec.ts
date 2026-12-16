import axe from 'axe-core'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, type Component } from 'vue'
import { pageCameToRest } from './animations'
import { mountInApp } from './mount'

// Every demo, and every example a guide draws.
const DEMOS = import.meta.glob<Component>(['../../playground/demos/**/*.vue', '../../playground/guides/**/*.vue'], { import: 'default' })
afterEach(() => page.viewport(1280, 900))

async function seriousProblems() {
  const { violations } = await axe.run(document, { resultTypes: ['violations'] })
  return violations
    .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
    .map(
      (violation) =>
        `${violation.id}: ${violation.nodes.map((node) => `${node.target.join(' ')} ${node.any.map((check) => check.message).join()}`).join(', ')}`,
    )
}

const pathOf = (name: string) => Object.keys(DEMOS).find((path) => path.endsWith(`/${name}.vue`))!

async function mountDemo(name: string) {
  const Demo = await DEMOS[pathOf(name)]()
  await mountInApp(() => h(Demo))
  await pageCameToRest()
}

describe('Every demo, as it’s first drawn', () => {
  for (const path of Object.keys(DEMOS)) {
    const name = path.split('/').at(-1)!.replace('.vue', '')
    it(`has nothing serious for axe: ${name}`, async () => {
      await mountDemo(name)
      expect(await seriousProblems()).toEqual([])
    })
  }
})

/** Draws the page dark, as `usePageScheme` does, on its surface, so axe reads each word against it. */
function inDark() {
  document.documentElement.classList.add('dark')
  document.body.style.background = 'var(--editor-surface)'
}

describe('Every demo, in dark', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dark')
    document.body.style.background = ''
  })
  for (const path of Object.keys(DEMOS)) {
    const name = path.split('/').at(-1)!.replace('.vue', '')
    it(`has nothing serious for axe: ${name}`, async () => {
      await mountDemo(name)
      inDark()
      await pageCameToRest()
      expect(await seriousProblems()).toEqual([])
    })
  }
})

describe('What a demo opens', () => {
  const opened = [
    { demo: 'ModalDemo', what: 'a dialog with a form', open: () => page.getByRole('button', { name: 'A form' }).click() },
    { demo: 'ModalDemo', what: 'a dialog that asks', open: () => page.getByRole('button', { name: 'A question' }).click() },
    { demo: 'SheetDemo', what: 'a sheet in front of the page', open: () => page.getByRole('button', { name: 'In front' }).click() },
    { demo: 'NameIdDemo', what: 'a dialog naming a page', open: () => page.getByRole('button', { name: 'New page' }).click() },
    { demo: 'PaletteDemo', what: 'the command palette', open: () => page.getByRole('button', { name: 'Open the palette' }).click() },
    { demo: 'ShortcutsDemo', what: 'the shortcuts', open: () => page.getByRole('button', { name: 'Show the shortcuts' }).click() },
    { demo: 'TourDemo', what: 'the tour', open: () => page.getByRole('button', { name: 'Start the tour' }).click() },
    { demo: 'BarPopoverDemo', what: 'a bar’s popover', open: () => page.getByRole('button', { name: 'Props' }).click() },
    { demo: 'ColourDemo', what: 'the colour picker', open: () => page.getByRole('button').first().click() },
    { demo: 'ChoiceDemo', what: 'a choice’s menu', open: () => page.getByRole('button', { name: 'Scheme' }).last().click() },
    { demo: 'ContextMenuDemo', what: 'the context menu', open: () => userEvent.click(page.getByRole('button').first(), { button: 'right' }) },
    { demo: 'FontDemo', what: 'the font list', open: () => page.getByRole('button', { name: /^Font:/ }).click() },
    {
      demo: 'UndoDemo',
      what: 'the undo history, with steps in it',
      open: async () => {
        await page.getByRole('button', { name: 'Add a card' }).click()
        await page.getByRole('button', { name: 'Add a card' }).click()
        await page.getByRole('button', { name: 'Undo', exact: true }).click()
      },
    },
    {
      demo: 'LayerTreeDemo',
      what: 'a layer being renamed',
      open: () => page.elementLocator(document.querySelector('.layer-tree-row-label')!).dblClick(),
    },
    { demo: 'VersionHistoryDemo', what: 'a saved version picked', open: () => page.getByRole('button', { name: /Version 1/ }).click() },
    { demo: 'InspectorRowDemo', what: 'a mixed row opened', open: () => page.getByRole('button', { name: 'Corner radius: Mixed' }).click() },
    { demo: 'CopyDemo', what: 'a copy button, clicked', open: () => page.getByRole('button', { name: 'Copy the id' }).click() },
    { demo: 'BaseFloatingDemo', what: 'a base menu', open: () => page.getByRole('button', { name: 'Actions' }).click() },
    { demo: 'BaseFloatingDemo', what: 'a base popover', open: () => page.getByRole('button', { name: 'Details' }).click() },
    { demo: 'BaseMenubarDemo', what: 'a menubar’s menu', open: () => page.getByRole('menuitem', { name: 'View' }).click() },
    { demo: 'BaseDialogsDemo', what: 'a base modal', open: () => page.getByRole('button', { name: 'A modal' }).click() },
    { demo: 'BaseDialogsDemo', what: 'a base drawer', open: () => page.getByRole('button', { name: 'A drawer' }).click() },
    { demo: 'BaseDialogsDemo', what: 'a base side panel', open: () => page.getByRole('button', { name: 'A side panel' }).click() },
    {
      demo: 'BaseSelectDemo',
      what: 'a base combobox, searched',
      open: async () => {
        await page.getByRole('button', { name: 'Font' }).click()
        await page.getByPlaceholder('Search…').fill('ne')
      },
    },
    { demo: 'BaseFeedbackDemo', what: 'a base toast', open: () => page.getByRole('button', { name: 'An undoable toast' }).click() },
    {
      demo: 'PromptDemo',
      what: 'a prompt sent, running with Stop',
      open: async () => {
        await page.getByRole('textbox', { name: 'What to make' }).fill('A card for scores')
        await page.getByRole('button', { name: /Make it/ }).click()
      },
    },
  ]
  for (const { demo, what, open } of opened) {
    it(`has nothing serious for axe: ${what}`, async () => {
      await mountDemo(demo)
      await open()
      await pageCameToRest()
      expect(await seriousProblems()).toEqual([])
      await userEvent.keyboard('{Escape}')
    })
  }

  const onAPhone = [
    { demo: 'BaseFloatingDemo', what: 'a base menu', open: () => page.getByRole('button', { name: 'Actions' }).click() },
    { demo: 'DashboardDemo', what: 'the switcher', open: () => page.elementLocator(document.querySelector('.dashboard-switcher')!).click() },
    { demo: 'DashboardDemo', what: 'the account menu', open: () => page.getByRole('button', { name: /Ada Lovelace/ }).click() },
    { demo: 'ContextMenuDemo', what: 'the context menu', open: () => userEvent.click(page.getByRole('button').first(), { button: 'right' }) },
  ]
  for (const { demo, what, open } of onAPhone) {
    it(`has nothing serious for axe: ${what}, a sheet on a phone`, async () => {
      await page.viewport(390, 844)
      await mountDemo(demo)
      await open()
      await pageCameToRest()
      expect(document.querySelector('.editor-sheet')).not.toBeNull()
      expect(await seriousProblems()).toEqual([])
      await userEvent.keyboard('{Escape}')
    })
  }

  it('has nothing serious for axe: the docks’ sheet, on a phone', async () => {
    await page.viewport(390, 844)
    await mountDemo('DocksDemo')
    await page.getByRole('button', { name: 'Theme' }).click()
    await pageCameToRest()
    expect(await seriousProblems()).toEqual([])
  })
})
