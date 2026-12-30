import { afterEach, describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { render } from 'vitest-browser-vue'
import { defineComponent, h, ref } from 'vue'
import BaseApp from '@/components/base/BaseApp/BaseApp.vue'
import BaseDropdownMenu from '@/components/base/BaseDropdownMenu/BaseDropdownMenu.vue'
import BasePopover from '@/components/base/BasePopover/BasePopover.vue'
import BaseSlideover from '@/components/base/BaseSlideover/BaseSlideover.vue'
import BaseSpinner from '@/components/base/BaseSpinner/BaseSpinner.vue'
import BaseSplitPanes from '@/components/base/BaseSplitPanes/BaseSplitPanes.vue'
import ThemeButton from '@/components/shell/ThemeButton/ThemeButton.vue'
import { useLabels } from '@/composables/useLabels'
import { usePins } from '@/composables/usePins'
import { usePageScheme } from '@/composables/usePageScheme'
import { useShortcuts } from '@/composables/useShortcuts'
import { useToaster } from '@/composables/useToaster'
import { mountInApp } from '../mount'

const appsOwnList = document.createElement('ul')
appsOwnList.textContent = 'The app’s own list'
const appsOwnMenu = document.createElement('div')
appsOwnMenu.innerHTML = `
  <div data-reka-popper-content-wrapper><div role="menu" data-slot="content"><div data-slot="item">The app’s own item</div></div></div>
  <section class="dark" data-tour-active>The app’s own dark section</section>`

const tailwindsLayers = document.createElement('style')
tailwindsLayers.textContent = '@layer theme, base, components, utilities; @layer utilities { .p-3px { padding: 3px } }'

afterEach(() => {
  appsOwnList.remove()
  appsOwnMenu.remove()
  tailwindsLayers.remove()
})

describe('BaseApp', () => {
  it('resets its own parts and leaves the app’s elements outside it as they are', async () => {
    document.body.append(appsOwnList)
    await mountInApp(() => h('ul', 'Pegboard’s list'))
    await expect.element(page.getByText('Pegboard’s list')).toBeInTheDocument()

    const inside = getComputedStyle(page.getByText('Pegboard’s list').element())
    expect(inside.listStyleType).toBe('none')
    expect(inside.paddingInlineStart).toBe('0px')
    const outside = getComputedStyle(appsOwnList)
    expect(outside.listStyleType).toBe('disc')
    expect(outside.paddingInlineStart).toBe('40px')
  })

  it('resets in Tailwind’s base layer, below the utilities of a Tailwind app that declared its layers first', async () => {
    document.head.prepend(tailwindsLayers)
    await mountInApp(() => h('button', { class: 'p-3px' }, 'Padded'))
    await expect.element(page.getByRole('button', { name: 'Padded' })).toBeInTheDocument()
    expect(getComputedStyle(page.getByRole('button', { name: 'Padded' }).element()).paddingTop).toBe('3px')
  })

  it('leaves an app’s own menus, popovers, schemes and rings outside it as they are', async () => {
    document.body.append(appsOwnMenu)
    await mountInApp(() => h(BaseDropdownMenu, { open: true, items: [{ label: 'Duplicate' }] }, () => h('button', 'Actions')))
    await expect.element(page.getByRole('menuitem', { name: 'Duplicate' })).toBeVisible()

    const ours = getComputedStyle(page.getByRole('menu', { name: 'Actions' }).element())
    expect(ours.paddingTop).toBe('4px')
    const appsMenu = getComputedStyle(appsOwnMenu.querySelector('[role="menu"]')!)
    expect(appsMenu.paddingTop).toBe('0px')
    expect(appsMenu.minWidth).not.toBe('200px')
    expect(getComputedStyle(appsOwnMenu.querySelector('[data-slot="item"]')!).height).not.toBe('28px')
    expect(getComputedStyle(appsOwnMenu.querySelector('[data-reka-popper-content-wrapper]')!).zIndex).toBe('auto')
    const appsSection = getComputedStyle(appsOwnMenu.querySelector('section')!)
    expect(appsSection.colorScheme).toBe('normal')
    expect(appsSection.outlineStyle).toBe('none')
  })

  it('opens a popover, a menu and the toasts inside its root', async () => {
    await mountInApp(() => [
      h(BasePopover, { open: true }, { content: () => h('p', 'The picker') }),
      h(BaseDropdownMenu, { open: true, items: [{ label: 'Duplicate' }] }, () => h('button', 'Actions')),
    ])
    await expect.element(page.getByText('The picker')).toBeVisible()
    await expect.element(page.getByRole('menuitem', { name: 'Duplicate' })).toBeVisible()

    const root = document.querySelector('.editor-app')!
    expect(root.contains(page.getByText('The picker').element())).toBe(true)
    expect(root.contains(page.getByRole('menu').element())).toBe(true)
    expect(root.contains(document.querySelector('.base-toaster'))).toBe(true)
  })

  it('gives the page the element they open in, for another kit’s overlays', async () => {
    let given: HTMLElement | undefined
    await render({ render: () => h(BaseApp, null, { default: ({ portal }: { portal?: HTMLElement }) => ((given = portal), h('p', 'The page')) }) })
    await expect.element(page.getByText('The page')).toBeVisible()
    await expect.poll(() => given).toBe(document.querySelector('.editor-app-portals'))
  })

  it('takes a class for its root and for where its parts open', async () => {
    await render({ render: () => h(BaseApp, { ui: { root: 'page-root', portals: 'page-portals' } }, () => h('p', 'The page')) })
    await expect.element(page.getByText('The page')).toBeVisible()
    expect(page.getByText('The page').element().closest('.page-root')).not.toBeNull()
    expect(document.querySelector('.page-portals')?.matches('.editor-app-portals')).toBe(true)
  })

  it('leaves them to open at the end of the page without one', async () => {
    await render({ render: () => h(BasePopover, { open: true }, { content: () => h('p', 'On its own') }) })
    await expect.element(page.getByText('On its own')).toBeVisible()
    expect(page.getByText('On its own').element().closest('.editor-app')).toBeNull()
  })

  it('keeps its toasts apart from another BaseApp’s', async () => {
    const Adds = defineComponent({
      props: { title: { type: String, required: true } },
      setup: (props) => {
        useToaster().add({ title: props.title })
        return () => h('p', `Adds ${props.title}`)
      },
    })
    await render({ render: () => [h(BaseApp, null, () => h(Adds, { title: 'First' })), h(BaseApp, null, () => h(Adds, { title: 'Second' }))] })
    await expect.element(page.getByText('First', { exact: true })).toBeVisible()
    await expect.element(page.getByText('Second', { exact: true })).toBeVisible()
    const [first, second] = document.querySelectorAll('.editor-app')
    expect(first.querySelector('.base-toaster')!.textContent).toContain('First')
    expect(first.querySelector('.base-toaster')!.textContent).not.toContain('Second')
    expect(second.querySelector('.base-toaster')!.textContent).toContain('Second')
  })

  it('contained, fills the element it’s in, with what’s fixed inside it placed against it', async () => {
    const panel = Object.assign(document.createElement('div'), { style: 'margin: 3rem; height: 15rem' })
    document.body.append(panel)
    await render(
      { render: () => h(BaseApp, { contained: true }, () => h('p', { style: 'position: fixed; inset: auto 0 0 auto' }, 'Pinned')) },
      { container: panel },
    )
    await expect.element(page.getByText('Pinned')).toBeVisible()
    const root = document.querySelector('.editor-app')!.getBoundingClientRect()
    const given = panel.getBoundingClientRect()
    expect([root.top, root.height]).toEqual([given.top, given.height])
    expect(page.getByText('Pinned').element().getBoundingClientRect().bottom).toBe(given.bottom)
    panel.remove()
  })

  it('contained, keeps its scheme on its root and hears its shortcuts only while focus is in it', async () => {
    const pressed = ref(0)
    const outside = Object.assign(document.createElement('button'), { textContent: 'The app’s own button' })
    document.body.append(outside)
    const Page = defineComponent(() => {
      const scheme = usePageScheme()
      scheme.value = 'dark'
      useShortcuts([{ keys: ['meta', 'k'], run: () => pressed.value++ }])
      return () => h('p', 'The page')
    })
    await render({ render: () => h(BaseApp, { contained: true }, () => h(Page)) })
    await expect.element(page.getByText('The page')).toBeVisible()
    await expect.poll(() => document.querySelector('.editor-app')!.classList.contains('dark')).toBe(true)
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    outside.focus()
    await userEvent.keyboard('{Meta>}k{/Meta}')
    expect(pressed.value).toBe(0)
    await page.getByText('The page').click()
    await userEvent.keyboard('{Meta>}k{/Meta}')
    expect(pressed.value).toBe(1)
    outside.remove()
  })

  it('contained and given a scheme, draws that one as it changes, remembers none, and has no theme to pick', async () => {
    localStorage.setItem('pegboard-contained-scheme', 'dark')
    const scheme = ref<'light' | 'dark'>('light')
    const Page = defineComponent(() => {
      const shown = usePageScheme()
      return () => [h('p', `The page, ${shown.value}`), h(ThemeButton)]
    })
    await render({ render: () => h(BaseApp, { contained: true, scheme: scheme.value }, () => h(Page)) })
    await expect.element(page.getByText('The page, light')).toBeVisible()
    expect(document.querySelector('.editor-app')!.classList.contains('dark')).toBe(false)
    expect(page.getByRole('button', { name: /^Theme:/ }).elements()).toEqual([])
    scheme.value = 'dark'
    await expect.element(page.getByText('The page, dark')).toBeVisible()
    expect(document.querySelector('.editor-app')!.classList.contains('dark')).toBe(true)
    localStorage.removeItem('pegboard-contained-scheme')
  })

  it('gives its parts its words, English for any it leaves out', async () => {
    const Says = defineComponent(() => {
      const labels = useLabels()
      return () => h('p', `Says ${labels.value.close}`)
    })
    await render({ render: () => [h(BaseApp, { labels: { close: 'Fermer' } }, () => h(Says)), h(Says)] })
    await expect.element(page.getByText('Says Fermer')).toBeVisible()
    await expect.element(page.getByText('Says Close')).toBeVisible()
  })

  it('has its parts say its words, filled in, and a part’s own prop say its own', async () => {
    const labels = { splitPanesResize: 'Redimensionner {pane}', loading: 'Chargement' }
    const panes = [
      { id: 'layers', label: 'Calques', size: 50 },
      { id: 'canvas', size: 50 },
    ]
    await render({
      render: () =>
        h(BaseApp, { labels }, () => [
          h('div', { style: 'height: 10rem' }, h(BaseSplitPanes, { panes })),
          h(BaseSpinner),
          h(BaseSpinner, { label: 'Envoi' }),
        ]),
    })
    await expect.element(page.getByRole('separator', { name: 'Redimensionner Calques' })).toBeInTheDocument()
    await expect.element(page.getByRole('status').getByText('Chargement')).toBeInTheDocument()
    await expect.element(page.getByRole('status').getByText('Envoi')).toBeInTheDocument()
  })

  it('draws an app’s accent in place of its blue, a shade of it that reads in the scheme each part is drawn in', async () => {
    const tinted = (scheme: string) =>
      h('p', { class: `accent-${scheme}`, style: 'color: var(--editor-primary); background: var(--editor-primary-soft)' }, scheme)
    await render({ render: () => h(BaseApp, { accent: '#10ab96' }, () => [tinted('light')]) })
    const drawn = (scheme: string) => {
      const style = getComputedStyle(document.querySelector(`.accent-${scheme}`)!)
      return [style.color, style.backgroundColor]
    }
    const light = drawn('light')
    expect(light[0]).toMatch(/^rgb\(\d+, \d+, \d+\)$/)
    expect(light[0]).not.toBe('rgb(16, 171, 150)')
    document.documentElement.classList.add('dark')
    try {
      await expect.poll(() => drawn('light')).toEqual(['rgb(16, 171, 150)', 'rgba(16, 171, 150, 0.16)'])
    } finally {
      document.documentElement.classList.remove('dark')
    }
  })

  it('draws its own blue without an accent, or with one that isn’t a colour', async () => {
    await render({ render: () => h(BaseApp, { accent: 'teal' }, () => h('p', { class: 'blue', style: 'color: var(--editor-primary)' }, 'Blue')) })
    expect(getComputedStyle(document.querySelector('.blue')!).color).toBe('rgb(36, 74, 238)')
  })

  it('squeezes the page beside a panel pinned to a side, its fixed parts placed in what’s left, the panel in the side', async () => {
    const Pinned = defineComponent(() => {
      const pins = usePins()!
      const held = ref(false)
      const hold = () => {
        pins.hold('end', () => 300)
        held.value = true
      }
      return () => [
        h('button', { onClick: hold }, 'Pin'),
        h('div', { class: 'fixed-at-the-right', style: 'position: fixed; top: 0; right: 0; width: 10px; height: 10px' }),
        held.value ? h('p', 'Held') : null,
      ]
    })
    await mountInApp(() => h(Pinned))
    const fixed = () => document.querySelector('.fixed-at-the-right')!.getBoundingClientRect().right
    expect(fixed()).toBe(window.innerWidth)
    await page.getByRole('button', { name: 'Pin' }).click()
    await expect.element(page.getByText('Held')).toBeInTheDocument()
    await expect.poll(fixed).toBe(window.innerWidth - 300)
    expect(document.querySelector('.editor-app-pin[data-side="end"]')!.getBoundingClientRect().width).toBe(300)
  })

  it('opens a menu in a panel pinned to a side there, not in the squeezed page, which would clip it', async () => {
    const Pinned = defineComponent(() => {
      const pins = usePins()!
      pins.hold('end', () => 300)
      return () =>
        h(
          BaseSlideover,
          { open: true, to: pins.target('end'), modal: false, overlay: false, transition: false, title: 'Pinned' },
          {
            body: () => h(BaseDropdownMenu, { items: [{ label: 'Zoom to fit' }] }, () => h('button', 'Zoom')),
          },
        )
    })
    await mountInApp(() => h(Pinned))
    await expect.element(page.getByRole('dialog', { name: 'Pinned' })).toBeVisible()
    await expect.poll(() => document.querySelector('.editor-app-pin[data-side="end"] .base-slideover')?.getAttribute('data-state')).toBe('open')
    await page.getByRole('button', { name: 'Zoom' }).click()
    const item = page.getByRole('menuitem', { name: 'Zoom to fit' })
    await expect.element(item).toBeVisible()
    expect(item.element().closest('.editor-app-pin[data-side="end"]')).toBeTruthy()
  })
})
