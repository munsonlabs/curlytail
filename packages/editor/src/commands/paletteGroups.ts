import type { PaletteGroup } from '@curlytail/pegboard'
import { describeSample } from '../canvas/describeSample'
import { FRAME_MODES, POINTERS, SCHEMES, WIDTHS } from '../canvas/options'
import type { Editor, EditorPanel } from '../types'

export function paletteGroups(editor: Editor): PaletteGroup[] {
  return [
    {
      id: 'widgets',
      label: 'Widgets',
      items: editor.widgets.map((widget) => ({
        label: widget.name ?? widget.id,
        suffix: widget.id === editor.selectedId ? 'open' : widget.id,
        icon: 'i-lucide-layout-template',
        onSelect: () => editor.select(widget.id),
      })),
    },
    ...studio.fromPlugins('commands'),
    { id: 'studio', label: 'Commands', items: studioCommands(studio) },
    { id: 'canvas', label: 'Canvas', items: canvasCommands(studio) },
  ]
}

function studioCommands(studio: Studio) {
  return [
    { label: 'New widget…', icon: 'i-lucide-plus', onSelect: () => (studio.open.newWidget = true) },
    { label: 'Import…', icon: 'i-lucide-import', onSelect: () => (studio.open.import = true) },
    { label: 'Export…', icon: 'i-lucide-download', onSelect: () => (studio.open.export = true) },
    { label: 'Undo', icon: 'i-lucide-undo-2', kbds: ['meta', 'z'], disabled: !studio.canUndo, onSelect: studio.undo },
    { label: 'Redo', icon: 'i-lucide-redo-2', kbds: ['shift', 'meta', 'z'], disabled: !studio.canRedo, onSelect: studio.redo },
    ...studio.docks.panelList.value
      .filter((panel: StudioPanel) => panel.button !== false)
      .map((panel) => ({
        label: `${editor.shown(panel.id) ? 'Hide' : 'Show'} ${panel.label}`,
        icon: panel.icon,
        kbds: panel.key ? [panel.key] : undefined,
        onSelect: () => editor.togglePanel(panel.id),
      })),
    { label: 'Put the panels back where they start', icon: 'i-lucide-layout-panel-left', onSelect: editor.resetDocks },
    { label: 'Keyboard shortcuts', icon: 'i-lucide-keyboard', kbds: ['?'], onSelect: () => (editor.open.shortcuts = true) },
    { label: 'Take the tour', icon: 'i-lucide-circle-help', onSelect: () => editor.tour?.start() },
  ]
}

function canvasCommands(studio: Studio) {
  return [
    ...POINTERS.map((each) => ({ label: `Pointer: ${each.label}`, icon: each.icon, onSelect: () => (studio.pointer = each.value) })),
    ...WIDTHS.map((each) => ({ label: `Width: ${each.label}, ${each.value}px`, icon: each.icon, onSelect: () => (studio.width = each.value) })),
    ...SCHEMES.map((each) => ({ label: `Light or dark: ${each.label}`, icon: each.icon, onSelect: () => (studio.scheme = each.value) })),
    ...FRAME_MODES.map((each) => ({ label: `Frames: ${each.label}`, icon: each.icon, onSelect: () => (studio.frameMode = each.value) })),
    ...studio.previews.map((data) => ({
      label: `Sample: ${describeSample(data, studio.samples.indexOf(data))}`,
      suffix: data === studio.sample ? 'drawn' : undefined,
      icon: 'i-lucide-database',
      onSelect: () => editor.focusSample(data),
    })),
  ]
}
