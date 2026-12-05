import { describe, expect, it } from 'vite-plus/test'
import { useZoom } from '@/composables/useZoom'

describe('useZoom', () => {
  it('starts at 100%, and steps in and out along its scales, stopping at either end', () => {
    const view = useZoom({ steps: [0.5, 1, 2] })
    expect(view.scale.value).toBe(1)
    view.zoomIn()
    view.zoomIn()
    expect(view.scale.value).toBe(2)
    view.zoomOut()
    view.zoomOut()
    view.zoomOut()
    expect(view.scale.value).toBe(0.5)
  })

  it('fits to whatever the canvas measures, and steps on from there', () => {
    const view = useZoom()
    view.fit()
    view.fitScale.value = 0.6
    expect(view.scale.value).toBe(0.6)
    view.zoomIn()
    expect(view.zoom.value).toBe(0.75)
    view.actual()
    expect(view.scale.value).toBe(1)
  })

  it('gives its keys for useShortcuts and its menu, the one it’s at checked', () => {
    const view = useZoom()
    expect(view.shortcuts.map((shortcut) => shortcut.label)).toEqual(['Zoom in', 'Zoom out', 'Zoom to 100%', 'Zoom to fit'])
    view.shortcuts.find((shortcut) => shortcut.label === 'Zoom to fit')!.run(new KeyboardEvent('keydown'))
    expect(view.menu.value[0].find((item) => 'checked' in item && item.checked)!.label).toBe('Fit')
  })
})
