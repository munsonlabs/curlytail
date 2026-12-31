import { describe, expect, it, vi } from 'vite-plus/test'
import { mount } from '@vue/test-utils'
import { h, ref } from 'vue'
import BaseApp from '@/components/base/BaseApp/BaseApp.vue'
import { DeviceFrame, DevicePanel, IosAppChrome, MaterialAppChrome, WidthHandle } from '@/features/devices'

const page = { default: '<iframe class="the-page" />' }

describe('IosAppChrome', () => {
  it('draws the page between a top bar and a tab bar', () => {
    const chrome = mount(IosAppChrome, { slots: page })
    expect(chrome.find('.the-page').exists()).toBe(true)
    expect(chrome.find('.ios-app-chrome-top-bar').exists()).toBe(true)
    expect(chrome.findAll('.ios-app-chrome-tab')).toHaveLength(5)
  })

  it('keeps the tab bar narrow on a wide screen, and lower on its side', () => {
    const chrome = (props: Record<string, unknown>) => mount(IosAppChrome, { props, slots: page }).attributes()
    expect(chrome({})).not.toHaveProperty('data-wide')
    expect(chrome({ wide: true })).toHaveProperty('data-wide')
    expect(chrome({ wide: true, landscape: true })).toHaveProperty('data-landscape')
  })
})

describe('MaterialAppChrome', () => {
  it("lays out the app's destinations as a bar on a phone", () => {
    const chrome = mount(MaterialAppChrome, { slots: page })
    expect(chrome.find('.the-page').exists()).toBe(true)
    expect(chrome.find('.material-app-chrome-bar').exists()).toBe(true)
    expect(chrome.find('.material-app-chrome-rail').exists()).toBe(false)
  })

  it('lays them out as a rail on a tablet, with no bar', () => {
    const chrome = mount(MaterialAppChrome, { props: { navigation: 'rail' }, slots: page })
    expect(chrome.find('.material-app-chrome-rail').exists()).toBe(true)
    expect(chrome.find('.material-app-chrome-bar').exists()).toBe(false)
    expect(chrome.attributes('data-navigation')).toBe('rail')
  })
})

describe('WidthHandle', () => {
  it('is a slider that says the width it has', () => {
    const handle = mount(WidthHandle, { props: { width: 411.6, label: 'The panel’s width', valueText: 'A phone' } })
    expect(handle.attributes()).toMatchObject({
      role: 'slider',
      'aria-valuenow': '412',
      'aria-valuetext': 'A phone',
      'aria-label': 'The panel’s width',
    })
  })

  it('steps wider with the arrow that points away from the thing, narrower with the other', async () => {
    const left = mount(WidthHandle, { props: { width: 400, side: 'left' } })
    await left.trigger('keydown', { key: 'ArrowLeft' })
    await left.trigger('keydown', { key: 'ArrowRight' })
    await left.trigger('keydown', { key: 'Enter' })
    expect(left.emitted('step')).toEqual([[1], [-1]])

    const right = mount(WidthHandle, { props: { width: 400, side: 'right' } })
    await right.trigger('keydown', { key: 'ArrowRight' })
    expect(right.emitted('step')).toEqual([[1]])
  })

  it('dragged, says the width it would be, outwards from its side, then that it was let go', async () => {
    const handle = mount(WidthHandle, { props: { width: 400, side: 'left' } })
    handle.element.setPointerCapture = () => {}
    await handle.trigger('pointerdown', { clientX: 500, pointerId: 1 })
    expect(handle.attributes('data-held')).toBe('true')
    await handle.trigger('pointermove', { clientX: 440 })
    await handle.trigger('pointerup')
    expect(handle.emitted('update:width')).toEqual([[460]])
    expect(handle.emitted('release')).toHaveLength(1)
    expect(handle.attributes('data-held')).toBeUndefined()
  })
})

describe('DeviceFrame', () => {
  it('spins in as it first comes out, and again when asked', async () => {
    const spin = ref(0)
    const frame = mount(() => h(DeviceFrame, { spin: spin.value }))
    expect(frame.find('.device-frame').attributes('data-arriving')).toBe('true')
    await frame.find('.device-frame-body').trigger('animationend')
    expect(frame.find('.device-frame').attributes('data-arriving')).toBeUndefined()
    spin.value = 1
    await vi.waitFor(() => expect(frame.find('.device-frame').attributes('data-arriving')).toBe('true'))
  })

  it('draws a page edge to edge when it covers, the status bar over it, and below the status bar otherwise', () => {
    expect(mount(DeviceFrame, { props: { cover: true } }).attributes('data-cover')).toBe('true')
    expect(mount(DeviceFrame).attributes('data-cover')).toBeUndefined()
  })

  it('keeps its clock to the minute while it’s drawn, and stops once it’s gone', async () => {
    vi.useFakeTimers()
    try {
      vi.setSystemTime(new Date(2026, 0, 1, 9, 41, 50))
      const frame = mount(DeviceFrame)
      const clock = () =>
        frame
          .findAll('span')
          .find((span) => /^\d{1,2}:\d{2}$/.test(span.text()))
          ?.text()
      expect(clock()).toBe('9:41')
      await vi.advanceTimersByTimeAsync(15_000)
      expect(clock()).toBe('9:42')
      frame.unmount()
      expect(vi.getTimerCount()).toBe(0)
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('DevicePanel', () => {
  it('draws what’s on the device with the device picked, remembered under its key, and says what it is on', async () => {
    localStorage.setItem('test-panel-device', JSON.stringify('tablet'))
    const panel = mount(DevicePanel, {
      props: { open: true, title: 'The front page', lead: 'What readers get', storageKey: 'test-panel' },
      slots: { default: '<template #default="screen"><p class="screen">{{ screen.device }} {{ screen.platform }}</p></template>' },
      attachTo: document.body,
    })
    await vi.waitFor(() => expect(document.querySelector('.screen')?.textContent).toBe('tablet ios'))
    expect(document.body.textContent).toContain('What readers get, on a tablet.')
    panel.unmount()
    localStorage.clear()
  })

  it('pins beside the page in a BaseApp, holding its side, remembered till it’s unpinned, and has no pin outside one', async () => {
    const open = ref(true)
    const app = mount(
      () =>
        h(BaseApp, null, () =>
          h(
            DevicePanel,
            {
              open: open.value,
              title: 'The front page',
              lead: 'What readers get',
              storageKey: 'test-pin',
              'onUpdate:open': (now: boolean) => (open.value = now),
            },
            { default: () => h('p', { class: 'screen' }, 'On the device') },
          ),
        ),
      { attachTo: document.body },
    )
    const pin = () => document.querySelector<HTMLButtonElement>('[aria-label="Pin it beside the page"], [aria-label="Unpin it"]')
    await vi.waitFor(() => expect(pin()).toBeTruthy())
    pin()!.click()
    await vi.waitFor(() => expect(document.querySelector('.editor-app-pin[data-side="end"] .screen')).toBeTruthy())
    expect(document.querySelector('.editor-app')!.classList.contains('editor-app-pinned')).toBe(true)
    expect(localStorage.getItem('test-pin-pinned')).toBe(JSON.stringify('end'))
    pin()!.click()
    await vi.waitFor(() => expect(document.querySelector('.editor-app')!.classList.contains('editor-app-pinned')).toBe(false))
    app.unmount()
    localStorage.clear()
    const bare = mount(DevicePanel, {
      props: { open: true, title: 'The front page', lead: 'What readers get', storageKey: 'test-pin' },
      attachTo: document.body,
    })
    await vi.waitFor(() => expect(document.body.textContent).toContain('The front page'))
    expect(pin()).toBeNull()
    bare.unmount()
  })
})
