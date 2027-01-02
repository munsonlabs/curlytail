import type { Definition } from '@curlytail/core'
import { isComponent } from '@curlytail/core/definitions'
import type { PaletteGroup } from '@curlytail/pegboard'
import { describeSample } from '../canvas/describeSample'
import { FRAME_MODES, POINTERS, SCHEMES, widthChoices } from '../canvas/options'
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
    ...editor.fromPlugins('commands'),
    { id: 'editor', label: 'Commands', items: editorCommands(editor) },
    ...(editor.simple || !editor.selected ? [] : [{ id: 'variants', label: 'When it draws', items: drawsCommands(editor, editor.selected) }]),
    { id: 'canvas', label: 'Canvas', items: canvasCommands(editor) },
  ]
}

function editorCommands(editor: Editor) {
  return [
    { label: 'New widget or component…', icon: 'i-lucide-plus', onSelect: () => (editor.open.newWidget = true) },
    { label: 'Theme', icon: 'i-lucide-palette', kbds: ['t'], disabled: !editor.selected, onSelect: () => editor.showPanel('theme') },
    { label: 'Import…', icon: 'i-lucide-import', onSelect: () => (editor.open.import = true) },
    { label: 'Export…', icon: 'i-lucide-download', onSelect: () => (editor.open.export = true) },
    { label: 'Undo', icon: 'i-lucide-undo-2', kbds: ['meta', 'z'], disabled: !editor.canUndo, onSelect: editor.undo },
    { label: 'Redo', icon: 'i-lucide-redo-2', kbds: ['shift', 'meta', 'z'], disabled: !editor.canRedo, onSelect: editor.redo },
    ...editor.docks.panelList.value
      .filter((panel: EditorPanel) => panel.button !== false)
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

// Full's: when the open widget draws, and its variants, each one to draw and edit.
function drawsCommands(editor: Editor, selected: Definition) {
  const choices = [
    { value: 'auto', label: 'Automatic' },
    { value: 'follow', label: 'Follow' },
    { value: 'base', label: 'Base' },
    ...(selected.variants ?? []).map((variant) => ({ value: variant.id, label: variant.id })),
  ]
  return [
    ...(isComponent(selected) ? [] : [{ label: 'When it draws…', icon: 'i-lucide-filter', onSelect: () => (editor.open.match = true) }]),
    { label: 'Variants and rules…', icon: 'i-lucide-git-branch', onSelect: () => (editor.open.variants = true) },
    ...choices.map((choice) => ({
      label: `Variant: ${choice.label}`,
      suffix: choice.value === editor.variant ? 'drawn' : undefined,
      icon: 'i-lucide-git-branch',
      onSelect: () => (editor.variant = choice.value),
    })),
  ]
}

function canvasCommands(editor: Editor) {
  return [
    ...POINTERS.map((each) => ({ label: `Pointer: ${each.label}`, icon: each.icon, onSelect: () => (editor.pointer = each.value) })),
    ...widthChoices(editor).map((each) => ({
      label: `Width: ${each.label}, ${each.value}px`,
      icon: each.icon,
      onSelect: () => (editor.width = each.value),
    })),
    ...SCHEMES.map((each) => ({ label: `Light or dark: ${each.label}`, icon: each.icon, onSelect: () => (editor.scheme = each.value) })),
    ...FRAME_MODES.map((each) => ({ label: `Frames: ${each.label}`, icon: each.icon, onSelect: () => (editor.frameMode = each.value) })),
    ...editor.previews.map((data) => ({
      label: `Sample: ${describeSample(data, editor.samples.indexOf(data))}`,
      suffix: data === editor.sample ? 'drawn' : undefined,
      icon: 'i-lucide-database',
      onSelect: () => editor.focusSample(data),
    })),
  ]
}
