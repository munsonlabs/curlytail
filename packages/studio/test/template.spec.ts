import { describe, expect, it, vi } from 'vite-plus/test'
import { createKit, type Definition, type LayoutDefinition } from '@curlytail/core'
import { copyFromTemplate, kitLook } from '@curlytail/core/editing'
import { startLibrary, templateOf } from '../src/host/template'

const kit = createKit({ sources: [] })
const card: Definition = { version: 2, id: 'card', root: { id: 'title', type: 'Text', props: { text: 'Rail strike called off' } } }
const front: LayoutDefinition = { version: 1, id: 'front', name: 'Front', sections: [{ slots: [{ id: 'lead' }] }] }

describe('an app’s template', () => {
  it('is its widgets and layouts as the studio writes them, and its kit’s look, or nothing for no app', () => {
    const { widgets, layouts, theme } = templateOf({ kit, widgets: [card], layouts: [front] })
    expect(widgets).toEqual([card])
    expect(layouts).toEqual([front])
    expect(theme).toEqual(kitLook(kit))
    expect(templateOf()).toEqual({ widgets: [], layouts: [], theme: {} })
  })

  it('starts a library with copies of the template, each knowing the template widget or layout it came from, and its look, or with nothing from scratch', async () => {
    const client = { saveDrafts: vi.fn(async () => {}), saveLayouts: vi.fn(async () => {}), saveThemeTemplate: vi.fn(async () => {}) }
    const template = { widgets: [card], layouts: [front], theme: { '--w-accent': '#07866b' } }
    await startLibrary(client, 'sport', template, true)
    expect(client.saveDrafts).toHaveBeenCalledWith('sport', [copyFromTemplate(card)])
    expect(copyFromTemplate(card).template).toMatchObject({ id: card.id, base: card })
    expect(client.saveLayouts).toHaveBeenCalledWith('sport', [copyFromTemplate(front)])
    expect(client.saveThemeTemplate).toHaveBeenCalledWith('sport', { base: { '--w-accent': '#07866b' } })
    client.saveDrafts.mockClear()
    client.saveThemeTemplate.mockClear()
    await startLibrary(client, 'sport', template, false)
    expect(client.saveDrafts).not.toHaveBeenCalled()
    expect(client.saveThemeTemplate).not.toHaveBeenCalled()
    expect(client.saveLayouts).toHaveBeenLastCalledWith('sport', [])
  })
})
