import type { Definition } from '@curlytail/core'
import { isComponent } from '@curlytail/core/editing'
import type { PaletteGroup } from '@curlytail/pegboard'
import { describeSample } from '../canvas/describeSample'
import { FRAME_MODES, POINTERS, SCHEMES, WIDTHS } from '../canvas/options'
import type { Studio } from '../types'

export function paletteGroups(studio: Studio): PaletteGroup[] {
  return [
    {
      id: 'widgets',
      label: 'Widgets',
      items: studio.widgets.map((widget) => ({
        label: widget.name ?? widget.id,
        suffix: widget.id === studio.selectedId ? 'open' : widget.id,
        icon: 'i-lucide-layout-template',
        onSelect: () => studio.select(widget.id),
      })),
    },
    ...studio.fromPlugins('commands'),
    { id: 'studio', label: 'Commands', items: studioCommands(studio) },
    ...(studio.simple || !studio.selected ? [] : [{ id: 'variants', label: 'When it draws', items: drawsCommands(studio, studio.selected) }]),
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
    ...studio.docks.panelList.value.map((panel) => ({
      label: `${studio.shown(panel.id) ? 'Hide' : 'Show'} ${panel.label}`,
      icon: panel.icon,
      kbds: panel.key ? [panel.key] : undefined,
      onSelect: () => studio.togglePanel(panel.id),
    })),
    { label: 'Put the panels back where they start', icon: 'i-lucide-layout-panel-left', onSelect: studio.resetDocks },
    { label: 'Keyboard shortcuts', icon: 'i-lucide-keyboard', kbds: ['?'], onSelect: () => (studio.open.shortcuts = true) },
    { label: 'Take the tour', icon: 'i-lucide-circle-help', onSelect: () => studio.tour?.start() },
  ]
}

// Full's: when the open widget draws, and its variants, each one to draw and edit.
function drawsCommands(studio: Studio, selected: Definition) {
  const choices = [
    { value: 'auto', label: 'Automatic' },
    { value: 'follow', label: 'Follow' },
    { value: 'base', label: 'Base' },
    ...(selected.variants ?? []).map((variant) => ({ value: variant.id, label: variant.id })),
  ]
  return [
    ...(isComponent(selected) ? [] : [{ label: 'When it renders…', icon: 'i-lucide-filter', onSelect: () => (studio.open.match = true) }]),
    { label: 'Variants and rules', icon: 'i-lucide-git-branch', onSelect: () => studio.showPanel('variants') },
    ...choices.map((choice) => ({
      label: `Variant: ${choice.label}`,
      suffix: choice.value === studio.variant ? 'drawn' : undefined,
      icon: 'i-lucide-git-branch',
      onSelect: () => (studio.variant = choice.value),
    })),
  ]
}

function canvasCommands(studio: Studio) {
  return [
    ...POINTERS.map((each) => ({ label: `Pointer: ${each.label}`, icon: each.icon, onSelect: () => (studio.pointer = each.value) })),
    ...WIDTHS.map((each) => ({ label: `Width: ${each.label}, ${each.value}px`, icon: each.icon, onSelect: () => (studio.width = each.value) })),
    ...SCHEMES.map((each) => ({ label: `Light or dark: ${each.label}`, icon: each.icon, onSelect: () => (studio.scheme = each.value) })),
    ...FRAME_MODES.map((each) => ({ label: `Frames: ${each.label}`, icon: each.icon, onSelect: () => (studio.frameMode = each.value) })),
    ...studio.frames
      .filter(() => studio.frameMode === 'samples')
      .map((frame) => ({
        label: `Sample: ${describeSample(frame.data, studio.samples.indexOf(frame.data))}`,
        icon: 'i-lucide-database',
        onSelect: frame.focus,
      })),
  ]
}
