import { defineAsyncComponent, type Component } from 'vue'
import type { Controls } from './controls'

const DEMOS = import.meta.glob<Component>('../demos/**/*Demo.vue', { import: 'default' })
const PREVIEWS = import.meta.glob<Component>('../demos/**/*Preview.vue', { import: 'default' })
const SOURCES = import.meta.glob<string>('../demos/**/*Demo.vue', { query: '?raw', import: 'default' })

interface EntryOptions {
  /** Drawn across the whole frame, edge to edge, not centred in it. */
  full?: boolean
  /** The demo listens for keys on the window: the playground leaves its own (⌘K, the zoom's) to it while it's open. */
  ownsKeys?: boolean
  /** What the page documents and imports, for one of pegboard's other entries: otherwise the names in `from`. */
  api?: string[]
  controls?: Controls
}

/**
 * One element of pegboard as the playground shows it: its demo (`file`, `fields/NumberFieldDemo` for
 * `demos/fields/NumberFieldDemo.vue`, in the folder named for its kind, or `features/<name>/` for a feature's), loaded
 * when it's opened, and that same file's source, as the example of how to use it. Its card on the front page shows its
 * `…Preview.vue` beside it, if it has one (`fields/NumberFieldPreview.vue`), or else the demo itself, made small.
 */
const entry = (id: string, name: string, from: string, description: string, file: string, options: EntryOptions = {}) => {
  const { full = false, ownsKeys = false, api, controls } = options
  const preview = PREVIEWS[`../demos/${file.replace(/Demo$/, 'Preview')}.vue`]
  return {
    id,
    name,
    from,
    description,
    file,
    full,
    ownsKeys,
    controls,
    api: api ?? from.split(', '),
    module: from.startsWith('@') ? from : '@curlytail/pegboard',
    demo: defineAsyncComponent(DEMOS[`../demos/${file}.vue`]),
    preview: preview ? defineAsyncComponent(preview) : undefined,
    source: SOURCES[`../demos/${file}.vue`],
  }
}

export type Entry = ReturnType<typeof entry> & { group: string; groupIcon: string }

/** Every part, by kind, Base first: what the rest is drawn with. */
export const CATALOGUE = [
  {
    label: 'Base',
    icon: 'i-lucide-box',
    summary: 'The primitives the rest is drawn with: buttons, menus, fields, dialogs.',
    items: [
      entry(
        'base-buttons',
        'Buttons and marks',
        'BaseButton, BaseIcon, addLucideIcons, lucideFromCdn, BaseKbd, BaseBadge, BaseSeparator, BaseSkeleton',
        'What the rest is drawn with: a button in its colours, variants and sizes, or a link; an icon, drawn offline; a key; a badge; a line between; a skeleton.',
        'base/BaseButtonsDemo',
        { controls: { of: 'BaseButton', values: { label: 'Save', icon: 'i-lucide-check', color: 'neutral', variant: 'solid' } } },
      ),
      entry(
        'base-caption',
        'Caption',
        'BaseCaption',
        'A line of small, quiet words about what it’s under or beside: what a box holds, where something came from, a footnote; an icon before it if it’s given one.',
        'base/BaseCaptionDemo',
        { controls: { of: 'BaseCaption', values: { text: 'Saved a minute ago', icon: 'i-lucide-history' } } },
      ),
      entry(
        'base-visually-hidden',
        'Visually hidden',
        'BaseVisuallyHidden',
        'Words a screen reader says and the page doesn’t show, from Reka UI: what a dot’s colour or an icon alone says to the eye, said in words where it is in the line.',
        'base/BaseVisuallyHiddenDemo',
      ),
      entry(
        'base-floating',
        'Tooltips, menus and popovers',
        'BaseTooltip, BaseDropdownMenu, BasePopover',
        'What floats beside what opened it, from Reka UI: a tooltip with its keys, a menu of items with a submenu, and a popover.',
        'base/BaseFloatingDemo',
      ),
      entry(
        'base-menubar',
        'Menubar',
        'BaseMenubar',
        'File, Edit and View, as a desktop app has them, from Reka UI: each menu’s items as a dropdown menu’s, the arrows going along the bar.',
        'base/BaseMenubarDemo',
      ),
      entry(
        'base-dialogs',
        'Modals and drawers',
        'BaseModal, BaseDrawer, BaseSlideover',
        'A dialog over the page, from Reka UI; a sheet dragged from an edge, from vaul-vue; and a panel at a side, from Reka UI. Each laid out as a head, a body, a footer.',
        'base/BaseDialogsDemo',
      ),
      entry(
        'base-fields',
        'Fields',
        'BaseInput, BaseTextarea, BaseInputNumber, BaseFormField, useFormField, provideFormField, BaseSlider',
        'A line, a growing box of lines, a number stepped with − and +, and a slider, labelled and described by the form field they’re in.',
        'base/BaseFieldsDemo',
      ),
      entry(
        'base-select',
        'Selects and comboboxes',
        'BaseSelect, BaseCombobox',
        'One of a list, from Reka UI: a select opened from a button; a combobox whose list is searched as it’s typed in, picking one or several, adding what isn’t there.',
        'base/BaseSelectDemo',
        {
          controls: {
            of: 'BaseSelect',
            values: { modelValue: 'start', items: ['start', 'center', 'end'], placeholder: 'Align' },
            choices: { modelValue: ['start', 'center', 'end'] },
          },
        },
      ),
      entry(
        'base-toggles',
        'Switches and checkboxes',
        'BaseSwitch, BaseCheckbox, BaseRadioGroup',
        'A setting on or off; a box ticked, or part-ticked for a list some of which is; one of a few choices, as dots or cards. Each with its label and a line saying more.',
        'base/BaseToggleDemo',
        { controls: { of: 'BaseSwitch', values: { modelValue: true, label: 'Snap to the grid' } } },
      ),
      entry(
        'base-avatar',
        'Avatars',
        'BaseAvatar, BaseAvatarGroup',
        'Someone as a round picture, from Reka UI: their image, their initials when it fails or there’s none, or an icon; several overlapping, the rest counted.',
        'base/BaseAvatarDemo',
        { controls: { of: 'BaseAvatar', values: { alt: 'Ada Lovelace', size: 'lg' } } },
      ),
      entry(
        'base-breadcrumb',
        'Breadcrumb',
        'BaseBreadcrumb',
        'Where a page is, as the steps to it: each a link back through the app’s router, or a button, the last the page itself.',
        'base/BaseBreadcrumbDemo',
      ),
      entry(
        'base-feedback',
        'Toasts and empty states',
        'BaseToaster, useToaster, BaseAlert, BaseEmpty, BaseApp, useLabels, usePortalTarget',
        'Toasts from anywhere (`useNotify`’s), shown by the toaster `BaseApp` draws; a note that stands out from the page; and what a place says with nothing in it.',
        'base/BaseFeedbackDemo',
      ),
      entry(
        'base-progress',
        'Progress and spinners',
        'BaseProgress, BaseSpinner',
        'How far something has got, as a bar from Reka UI, or a bar that moves while that isn’t known; and a ring that turns while a place waits. Both stand still for a reader who’s asked for less motion.',
        'base/BaseProgressDemo',
        { controls: { of: 'BaseProgress', values: { value: 40, label: 'Uploading' }, wide: true } },
      ),
      entry(
        'base-palette',
        'Command palette',
        'BaseCommandPalette',
        'Commands searched as they’re typed, near matches too, in groups: the list `CommandPalette` puts in a dialog.',
        'base/BasePaletteDemo',
      ),
      entry(
        'base-tabs',
        'Tabs',
        'BaseTabs',
        'Panels one at a time, chosen by their tabs, from Reka UI: filled in their colour on a track, or underlined; in a row or down a side, or tabs alone.',
        'base/BaseTabsDemo',
        {
          controls: {
            of: 'BaseTabs',
            values: {
              modelValue: 'layers',
              label: 'Panels',
              items: [
                { value: 'layers', label: 'Layers', icon: 'i-lucide-layers' },
                { value: 'assets', label: 'Assets', icon: 'i-lucide-image' },
                { value: 'history', label: 'History', icon: 'i-lucide-history' },
              ],
            },
            choices: { modelValue: ['layers', 'assets', 'history'] },
          },
        },
      ),
      entry(
        'base-split-panes',
        'Split panes',
        'BaseSplitPanes',
        'Panes beside or above each other, resized by the handles between them, from Reka UI: each with its least and most size, one that folds away, and the sizes kept for next time.',
        'base/BaseSplitPanesDemo',
      ),
      entry(
        'site-icon',
        'Site icon',
        'SiteIcon',
        'A website’s own icon beside its name or address, from its address or the icon’s own; a globe, or any icon, in its place when there’s no site or its icon fails.',
        'base/SiteIconDemo',
      ),
    ],
  },
  {
    label: 'Shell',
    icon: 'i-lucide-app-window',
    summary: 'The editor’s frame: surfaces, pills, toolbars, the theme.',
    items: [
      entry(
        'surfaces',
        'Surfaces',
        'EditorSurface, EditorPill, EditorPanelHead, EditorIconButton',
        'What an editor is drawn on: the dotted stage, a surface for a panel, a deeper one for what floats, a pill for a toolbar, and a panel’s head with its quiet actions.',
        'shell/SurfacesDemo',
      ),
      entry(
        'editor-brand',
        'Brand',
        'EditorBrand',
        'An app’s mark and name, first in its top bar, sized as the pill’s buttons are: its own mark or an icon, a link home or the page’s heading, its name hidden in a narrow bar.',
        'shell/EditorBrandDemo',
        { controls: { of: 'EditorBrand', values: { name: 'Inkwell', icon: 'i-lucide-sparkles' } } },
      ),
      entry(
        'stage-frame',
        'Stage frame',
        'StageFrame',
        'The dotted stage in a frame, as a preview or a demo has it: a head with its name and its tools in a pill, the stage scrolling under it, a scheme of its own if it’s given one, and a foot.',
        'shell/StageFrameDemo',
      ),
      entry('theme', 'Theme', 'ThemeButton, useThemeMenu, usePageScheme', 'Light or dark, remembered in this browser.', 'shell/ThemeDemo'),
      entry(
        'keys-and-marks',
        'Keys and marks',
        'BaseKbd, SectionMark',
        'A key to press, beside a hint or on a button; and the mark that sits between two parts of a page.',
        'shell/MarksDemo',
        { controls: { of: 'BaseKbd', values: { value: '⌘K', variant: 'soft' } } },
      ),
      entry(
        'section-pill',
        'Section pill',
        'SectionPill',
        'A section of a page named by a small floating pill, how many it holds in a chip beside the name, and a control at the row’s end: an order to list in, a button.',
        'shell/SectionPillDemo',
        { controls: { of: 'SectionPill', values: { label: 'Libraries', count: 4 } } },
      ),
      entry(
        'page-tabs',
        'Page tabs',
        'PageTabs',
        'The pages of a part of an app as tabs in a floating pill, the open one marked by a highlight that slides to it; short of room, their icons, then one menu showing the page you’re on.',
        'shell/PageTabsDemo',
      ),
      entry(
        'entrance',
        'Entrance',
        'Entrance',
        'How the top of a page comes in as it opens: its mark popping in, then its title and line rising into place after it; still, for a reader who’s asked for less motion.',
        'shell/EntranceDemo',
        { controls: { of: 'Entrance', values: { motion: 'rise', delay: 200 } } },
      ),
      entry(
        'confirm-button',
        'Confirm button',
        'ConfirmButton, useConfirmTwice',
        'A button that asks before it acts: the first click asks, the second does it. Left alone, it stops asking.',
        'shell/ConfirmDemo',
        {
          controls: {
            of: 'ConfirmButton',
            values: { label: 'Delete', icon: 'i-lucide-trash-2' },
            choices: { color: ['error', 'warning', 'primary', 'neutral'] },
          },
        },
      ),
      entry(
        'disabled-reason',
        'Disabled, saying why',
        'DisabledReason',
        'A control that’s off, with a tooltip saying why when it’s pointed at or tabbed to: a button only someone else can press.',
        'shell/DisabledReasonDemo',
      ),
      entry(
        'bar-popover',
        'Bar popover',
        'BarPopover',
        'A toolbar button that opens a popover above it, with a tip, and amber when what it holds has changed.',
        'shell/BarPopoverDemo',
      ),
      entry(
        'context-menu',
        'Context menu',
        'ContextMenu',
        'The menu a right-click opens, where it was clicked: what can be done to the thing under the pointer.',
        'shell/ContextMenuDemo',
      ),
      entry(
        'tool-toggle',
        'Tool toggle',
        'ToolToggle',
        'A toolbar’s tools with one chosen, each picked by a click or its own key, as a design tool’s are.',
        'shell/ToolDemo',
      ),
      entry(
        'toolbar',
        'Toolbar',
        'EditorToolbar, EditorToolbarButton, EditorToolbarToggles, EditorToolbarSeparator',
        'A pill of buttons and toggles that’s one stop for Tab, the arrows moving along it, from Reka UI: a row along the top, or a column down a side.',
        'shell/ToolbarDemo',
      ),
      entry(
        'download',
        'Copy and download',
        'CopyButton, useCopy, download',
        'Copying to the clipboard, said in place by its button or with a toast; and saving text as a file.',
        'shell/CopyDemo',
      ),
    ],
  },
  {
    label: 'Fields',
    icon: 'i-lucide-text-cursor-input',
    summary: 'What an inspector is made of: values typed, picked, dragged and stepped.',
    items: [
      entry(
        'choice',
        'Choice',
        'EditorChoice, EditorChoicesMenu',
        'One of a few options in a toolbar, three ways as room allows: buttons, one button that cycles, or a menu. Several choices fold into one menu.',
        'fields/ChoiceDemo',
        {
          controls: {
            of: 'EditorChoice',
            values: {
              modelValue: 'light',
              label: 'Scheme',
              items: [
                { value: 'light', label: 'Light', icon: 'i-lucide-sun' },
                { value: 'dark', label: 'Dark', icon: 'i-lucide-moon' },
              ],
            },
            choices: { as: ['buttons', 'cycle', 'menu'] },
          },
        },
      ),
      entry(
        'segmented',
        'Segmented',
        'EditorSegmented',
        'A setting’s few options in a row, one chosen: raised rather than blue, as it’s a setting, not a selection.',
        'fields/SegmentedDemo',
        {
          controls: {
            of: 'EditorSegmented',
            values: {
              modelValue: 'md',
              label: 'Size',
              items: [
                { value: 'sm', label: 'S' },
                { value: 'md', label: 'M' },
                { value: 'lg', label: 'L' },
              ],
            },
          },
        },
      ),
      entry(
        'section',
        'Section',
        'EditorSection',
        'A section of an inspector: a small-caps label that folds it, and a dot when something in it has changed.',
        'fields/SectionDemo',
      ),
      entry(
        'suggest',
        'Suggest',
        'SuggestInput',
        'A field that takes anything typed and suggests from a list: arrows, Enter and Escape as in a menu.',
        'fields/SuggestDemo',
      ),
      entry(
        'colour',
        'Colour',
        'ColourSwatch, ColourField, LightDarkField',
        'A colour’s swatch that opens a picker: a theme’s swatches and recent colours first, then a pad, sliders and hex; a colour for light and dark, split into a pair.',
        'fields/ColourDemo',
      ),
      entry(
        'steps',
        'Steps',
        'StepSlider',
        'A value picked along named steps (a theme’s spacing, say), its name beside it; one slide is one undo.',
        'fields/StepsDemo',
        {
          controls: {
            of: 'StepSlider',
            values: { modelValue: '1rem', steps: ['0', '0.25rem', '0.5rem', '1rem', '1.5rem', '2rem'], label: 'Gap' },
            choices: { modelValue: ['0', '0.25rem', '0.5rem', '1rem', '1.5rem', '2rem'] },
            wide: true,
          },
        },
      ),
      entry(
        'align',
        'Align',
        'AlignGrid',
        'Where something sits in its box, as design tools pick it: a 3×3 grid, across and down.',
        'fields/AlignDemo',
      ),
      entry(
        'box-sides',
        'Box sides',
        'BoxSides',
        'A box’s margin and padding as design tools draw them: margin round padding round the element, a field for each side.',
        'fields/BoxSidesDemo',
      ),
      entry(
        'number-field',
        'Number field',
        'NumberField',
        'A number as design tools edit one: its label dragged to change it, arrows to step it, a unit or a sum typed in.',
        'fields/NumberFieldDemo',
      ),
      entry(
        'inspector-row',
        'Inspector row',
        'InspectorRow',
        'A row of an inspector: a field’s label, which can be dragged to change it, the field, a reset when it isn’t its default, and “Mixed” when what’s selected differs.',
        'fields/InspectorRowDemo',
      ),
      entry(
        'shadow',
        'Shadow',
        'ShadowEditor',
        'A box-shadow as design tools edit one: a layer each, with its colour, drop or inner, offsets, blur and spread.',
        'fields/ShadowDemo',
      ),
      entry(
        'gradient',
        'Gradient',
        'GradientEditor',
        'A gradient as design tools edit one: linear or radial, its angle, and its stops dragged along a bar, added with a click.',
        'fields/GradientDemo',
      ),
      entry(
        'font',
        'Font',
        'FontPicker',
        'A font family picked from a list searched as you type, each name drawn in its own font.',
        'fields/FontDemo',
      ),
      entry(
        'icon-picker',
        'Icon',
        'IconPicker, IconTile, searchIcons',
        'An icon picked from a grid searched by name and tag, or a name typed in; and the tile each icon is, with a dot for something to know about it.',
        'fields/IconPickerDemo',
      ),
      entry(
        'image-tile',
        'Image tile',
        'ImageTile',
        'An image where images are picked: the picture, its name, selected, and a button that takes it away.',
        'fields/ImageTileDemo',
      ),
      entry(
        'image-picker',
        'Image picker',
        'ImagePicker',
        'An image’s address picked from your images, or uploaded to pick: a small button beside the field it’s typed in.',
        'fields/ImagePickerDemo',
      ),
      entry(
        'file-drop',
        'File drop',
        'FileDrop',
        'Files dropped on it or chosen with its button, only the kinds it accepts; busy while what came uploads.',
        'fields/FileDropDemo',
      ),
    ],
  },
  {
    label: 'Overlays',
    icon: 'i-lucide-layers-2',
    summary: 'What opens over the page: dialogs, sheets, the palette, the keys.',
    items: [
      entry(
        'shortcuts',
        'Shortcuts',
        'useShortcuts, matches, shortcutGroups, ShortcutsSheet, useKeyBindings, keysFromEvent',
        'An editor’s keys, heard on the window and quiet while typing, and the sheet that lists them, where a person can give each other keys.',
        'overlays/ShortcutsDemo',
        { ownsKeys: true },
      ),
      entry(
        'command-palette',
        'Command palette',
        'CommandPalette, closeThenRun',
        'Every command, searched with ⌘K. A command runs once the palette has closed, so what it opens keeps the focus.',
        'overlays/PaletteDemo',
        { ownsKeys: true },
      ),
      entry(
        'modal',
        'Modal',
        'EditorModal',
        'A dialog: a title, a form for its body (Enter confirms), Cancel beside the one thing to do; busy while it works, held back until it’s ready. On a phone, a sheet from the bottom.',
        'overlays/ModalDemo',
      ),
      entry(
        'sheet',
        'Sheet',
        'EditorSheet, useNarrowScreen',
        'A sheet that comes up from the bottom, as a phone shows a dialog or a panel: in front of the page, or beside it with the page still usable.',
        'overlays/SheetDemo',
      ),
      entry(
        'name-id',
        'Name and id',
        'NameIdModal, slugify',
        'A dialog making something with a name and an id: the id follows the name until it’s typed itself.',
        'overlays/NameIdDemo',
      ),
    ],
  },
  {
    label: 'Feedback',
    icon: 'i-lucide-message-circle',
    summary: 'What the page says while it loads, saves, fails or has nothing.',
    items: [
      entry(
        'notify',
        'Notify',
        'useNotify, formatWhen, formatDuration, useElapsed, formatBytes',
        'Toasts as an editor shows them: done, done with an Undo, failed with its message, or failing as a .catch. And when something happened, how long it’s taken and how big a file is, in the reader’s own way.',
        'feedback/NotifyDemo',
      ),
      entry(
        'loading',
        'Loading and failed',
        'EditorSkeleton, CardGridSkeleton, LoadError',
        'A page while it loads, in its own shapes so nothing moves when it arrives (an editor, a grid of cards), and why it has nothing to show, with Try again.',
        'feedback/LoadingDemo',
      ),
      entry(
        'status-dot',
        'Status dot',
        'StatusDot',
        'How something is, as a small dot in its colour: live with a soft halo round it, happening now with a ring breathing out, waiting, failed, a preview, off.',
        'feedback/StatusDotDemo',
        { controls: { of: 'StatusDot', values: { color: 'success', halo: true, label: 'Live' } } },
      ),
      entry(
        'status-row',
        'Status row',
        'StatusRow',
        'One thing in a list and how it is: its dot, its name and a badge, where it is, what it has now or why it failed, and what can be done to it.',
        'feedback/StatusRowDemo',
        {
          controls: {
            of: 'StatusRow',
            values: { title: 'Production', badge: 'In use', detail: 'https://app.example.com/curlytail', note: 'News 5.20.0', color: 'success' },
          },
        },
      ),
      entry(
        'status-card',
        'Status card',
        'StatusCard',
        'How one step of something is, at a glance: tinted its colour, its name by a dot, how it is in a big line, a line more and what to do next; several in a row are the steps on the way, drafts to live.',
        'feedback/StatusCardDemo',
        {
          controls: {
            of: 'StatusCard',
            values: { name: 'Live', title: 'Readers see it', detail: 'Release 2, 24 Nov, 18:42', color: 'success', halo: true },
          },
        },
      ),
      entry(
        'issues',
        'Issues',
        'IssueList',
        'Problems as an editor lists them, errors and warnings, each picked to show where it is.',
        'feedback/IssuesDemo',
      ),
      entry(
        'saving',
        'Saving',
        'useSynced, SaveProblem, holdPage',
        'A value saved a moment after each change, holding the page until it is; and what to say when a save fails or someone else saved first.',
        'feedback/SavingDemo',
      ),
    ],
  },
  {
    label: 'Panels',
    icon: 'i-lucide-panels-top-left',
    summary: 'Whole panels: inserting, tokens, undo and versions.',
    items: [
      entry(
        'undo',
        'Undo and redo',
        'undoControls, useHistory, UndoHistory',
        'An undo history of labelled steps, and undo and redo as every editor offers them: the keys, a menu’s items and the toolbar’s buttons, each disabled while there’s nothing to do, and the steps listed, any one gone back to.',
        'panels/UndoDemo',
        { ownsKeys: true },
      ),
      entry(
        'version-history',
        'Version history',
        'VersionHistory',
        'Saved versions to look back over, the current one marked: one picked opens beside the list, for what restoring it would change, and is restored.',
        'panels/VersionHistoryDemo',
      ),
      entry(
        'insert-panel',
        'Insert panel',
        '@curlytail/pegboard/drag',
        'What can be put on a canvas, by group, searched: clicked to insert, or dragged out onto it.',
        'features/drag/InsertDemo',
        { api: ['InsertPanel'] },
      ),
      entry(
        'tokens',
        'Tokens',
        'TokensEditor, tokenKind',
        'A theme’s tokens changed over its own values, in groups, searched by name: each with the field that fits (a colour’s picker, light and dark; a size; a font; a shadow; a gradient), reset with a click.',
        'panels/TokensDemo',
      ),
    ],
  },
  {
    label: 'Canvas',
    icon: 'i-lucide-frame',
    summary: 'Over the canvas: zoom, rulers, a selection, what fits.',
    items: [
      entry(
        'zoom',
        'Zoom',
        'useZoom, ZOOMS',
        'How big a canvas draws: a step in or out, 100%, or fitted to the room, with a design tool’s keys and a menu.',
        'canvas/ZoomDemo',
        { ownsKeys: true },
      ),
      entry(
        'fit',
        'Fit to room',
        'useFitLevel',
        'Floating bars that fold step by step as the room gets smaller (a choice to one button, a label to its icon, buttons into ⋯) and unfold as it grows, never drawn half-folded.',
        'canvas/FitDemo',
      ),
      entry(
        'selection',
        'Selection frame',
        'SelectionFrame',
        'The selection as design tools draw it: an outline with corner handles, its name above and its size below, following it as it moves.',
        'canvas/SelectionDemo',
        { full: true },
      ),
      entry(
        'rulers',
        'Rulers and snapping',
        'CanvasRulers, snapRect, snap',
        'Rulers along the top and down the left in the canvas’s units, following its zoom and scroll; guides dragged out of them (and back to take them away); and a box that snaps to the guides and the other boxes as it’s dragged.',
        'canvas/RulersDemo',
        { full: true, ownsKeys: true, api: ['CanvasRulers', 'snapRect', 'snap', 'rulerTicks', 'guidesAfterDrag'] },
      ),
      entry(
        'canvas-frame',
        'Canvas frame',
        'CanvasFrame',
        'One frame on a canvas, as an artboard: a tag over it, its paper light or dark whatever the page’s, the one being edited drawn out and the others quieter, each one’s label making it the one.',
        'canvas/CanvasFrameDemo',
      ),
      entry(
        'canvas-hint',
        'Canvas hint',
        'CanvasHint',
        'A line over the canvas saying where edits go now, quiet or amber, with buttons to change it.',
        'canvas/CanvasHintDemo',
      ),
      entry(
        'canvas-placeholder',
        'Canvas placeholder',
        'CanvasPlaceholder',
        'A dashed box standing where something drew nothing, naming it and saying why, in the ink of the frame it’s on; red for one that failed.',
        'canvas/CanvasPlaceholderDemo',
        { controls: { of: 'CanvasPlaceholder', values: { label: 'Image', note: 'story.image is empty here', icon: 'i-lucide-image' } } },
      ),
    ],
  },
  {
    label: 'AI',
    icon: 'i-lucide-sparkles',
    summary: 'Asking the AI, in its own colour.',
    items: [
      entry(
        'prompt',
        'Prompt',
        'PromptField, PromptSuggestions, AiRing',
        'Asking the AI: a field in its colours that grows as it’s typed in, sent with its button or ⌘↵ and stopped while it runs, as a card on a page or inside a floating surface; things to ask, as pills under it; and the ring any field of the AI’s wears.',
        'ai/PromptDemo',
        {
          controls: {
            of: 'PromptField',
            values: { modelValue: '', action: 'Make it', placeholder: 'Describe a widget to make' },
            choices: { variant: ['card', 'inline'] },
          },
        },
      ),
      entry(
        'prompt-starters',
        'Prompt starters',
        'PromptStarters, MarkTrail',
        'What to start from under a request to the AI, a card each with its icon in a tile of its colour, its title and a line on it; and a trail of an app’s own mark walking faintly behind the request, pressed in one after another while it runs.',
        'ai/PromptStartersDemo',
      ),
      entry(
        'prompt-thread',
        'Prompt thread',
        'PromptThread, AiOrb',
        'What’s been asked of the AI and how each went, newest at the bottom: each request a bubble, and its answer beside the AI’s orb, turning quickly while it thinks, with what it was, how long it took, its steps as they go, a note on what it did or why it couldn’t, and what can be done with it.',
        'ai/PromptThreadDemo',
      ),
      entry(
        'ai-mark',
        'AI mark',
        'AiMark',
        'The AI’s mark, a sparkle white on its teal: before what the AI made or says, a request’s heading, a menu item that asks it.',
        'ai/AiMarkDemo',
        { controls: { of: 'AiMark', values: { label: 'AI' } } },
      ),
    ],
  },
  {
    label: 'Dashboard',
    icon: 'i-lucide-layout-dashboard',
    summary: 'An app’s frame: a sidebar that folds to a rail but never closes, its nav, panels, their bars.',
    items: [
      entry(
        'dashboard',
        'Dashboard',
        'DashboardGroup, DashboardSidebar, DashboardPanel, DashboardNavbar, DashboardPageHeader, DashboardSwitcher',
        'The whole frame: two pills along the top, the publication’s switcher and the page’s name in one, search, the theme, a new story and who’s signed in in the other; under them the nav, resized and folded and remembered, and a page beside it under its heading, with who’s editing and the range. The page is a newsroom’s: four numbers in one panel, each with a sparkline beside it, a line chart and a soft bar chart, and a table of stories to sort, tick, publish and page through, every number following the range picked above it. On a phone, what doesn’t fit along the top is in ⋯, and the nav is a bar of tabs.',
        'dashboard/DashboardDemo',
        { full: true },
      ),
      entry(
        'dashboard-sidebar',
        'Sidebar',
        'DashboardSidebar, DashboardSidebarCollapse',
        'A sidebar that’s always there: dragged wider or narrower, folded to a rail of icons from a button or by dragging it narrow, a workspace switcher in its head, on either side; on a phone, its rail or a bar of tabs with the rest in More.',
        'dashboard/SidebarDemo',
      ),
      entry(
        'dashboard-nav',
        'Nav',
        'DashboardNav',
        'Where a dashboard goes, from Reka UI’s navigation menu: the current place marked, badges, headings, groups that open, the arrows moving along it; as a rail, icons with tooltips and groups that open beside it.',
        'dashboard/NavDemo',
      ),
      entry(
        'dashboard-panel',
        'Panels and bars',
        'DashboardPanel, DashboardNavbar, DashboardToolbar',
        'A dashboard’s columns, each a head, a body that scrolls and a foot, one resized from its edge and remembered; a page’s navbar with its title and actions, and a toolbar of filters under it.',
        'dashboard/PanelDemo',
      ),
      entry(
        'dashboard-page-header',
        'Page header',
        'DashboardPageHeader',
        'The top of a page: its title, large, a quieter part after it, a line under it, and what acts on the page at its end, wrapping under it on a phone.',
        'dashboard/PageHeaderDemo',
        {
          controls: {
            of: 'DashboardPageHeader',
            values: { title: 'Newsroom', titleMuted: 'this week', description: 'How Harbour Post is read.', as: 'h2' },
          },
        },
      ),
      entry(
        'dashboard-switcher',
        'Switcher',
        'DashboardSwitcher',
        'Which workspace or publication a dashboard shows, and the others to switch to: logo and name, opening a list of each one’s logo, name and a line about it, picked with the arrows; the logo alone in a folded rail, its list opening beside it.',
        'dashboard/SwitcherDemo',
      ),
      entry(
        'user-item',
        'User',
        'UserItem',
        'Someone as a line: their avatar, name and a line under it, or the button that opens their menu; the avatar alone in a folded sidebar.',
        'dashboard/UserItemDemo',
        { controls: { of: 'UserItem', values: { name: 'Ada Lovelace', description: 'ada@acme.test', size: 'md' } } },
      ),
    ],
  },
  {
    label: 'Data',
    icon: 'i-lucide-table',
    summary: 'Showing data on a page: tables, pages of them, cards, numbers that matter, terms and their values.',
    items: [
      entry(
        'data-table',
        'Data table',
        'DataTable, sortRows, Pagination',
        'Rows under their columns’ headings: sorted by a click on a heading, ticked one at a time or all at once, opened to show more, loading and empty, scrolled under headings that stay; a page at a time with a pagination under it.',
        'data/DataTableDemo',
      ),
      entry(
        'pagination',
        'Pagination',
        'Pagination',
        'Which page of a list is shown, and the others to go to, from Reka UI: Previous, the pages near it with ellipses, and Next; or compact, “Page 2 of 9” between arrows.',
        'data/PaginationDemo',
        { controls: { of: 'Pagination', values: { total: 120, pageSize: 10, variant: 'pages' } } },
      ),
      entry(
        'card',
        'Card',
        'Card',
        'A part of a page with a heading: an icon in a tile, its title and a line under it, quiet buttons at its end, its body and a footer; outlined, subtle, raised or plain, and picked.',
        'data/CardDemo',
        {
          controls: {
            of: 'Card',
            values: { title: 'Readers', description: 'The last seven days', icon: 'i-lucide-users', color: 'neutral', variant: 'outline' },
          },
        },
      ),
      entry(
        'preview-card',
        'Preview card',
        'PreviewCard, AddCard',
        'Something drawn small on a stage as a card: a widget, a layout, a library by its first widget, its name opening it, how it is, what can be done to it and a ⋯ menu, lifting under the pointer; and the card after them that makes another.',
        'data/PreviewCardDemo',
        { controls: { of: 'PreviewCard', values: { title: 'Article card', description: 'article-card', scale: 0.5 } } },
      ),
      entry(
        'stat-tile',
        'Stat tile',
        'StatTile, StatGrid',
        'A number that matters, named, with how it changed (green when that’s good, red when it isn’t, said as a sentence to a screen reader), a chart under it, and a row of them that wraps.',
        'data/StatTileDemo',
      ),
      entry(
        'description-list',
        'Description list',
        'DescriptionList',
        'Terms and their values (Owner, Created, Status), a row each or in columns, any value drawn by its slot.',
        'data/DescriptionListDemo',
      ),
      entry(
        'line-diff',
        'Line diff',
        'LineDiff',
        'Two texts line by line: what’s gone, what’s new, and what’s the same folded round each change. A version against the draft.',
        'data/LineDiffDemo',
        {
          controls: {
            of: 'LineDiff',
            values: { before: '{\n  "title": "Harbour reopens"\n}', after: '{\n  "title": "Harbour reopens after the storm"\n}' },
          },
        },
      ),
    ],
  },
  {
    label: 'Charts',
    icon: 'i-lucide-chart-column',
    summary: 'Numbers drawn: a sparkline in a tile, bars and lines with their axes, legends and tooltips.',
    items: [
      entry(
        'sparkline',
        'Sparkline',
        'Sparkline',
        'A trend in a line, no axes, sized by its box: in a stat tile or a table’s row. Quiet for a screen reader unless it’s given a label, then read as its first and last values.',
        'charts/SparklineDemo',
        { controls: { of: 'Sparkline', values: { values: [42, 48, 45, 51, 58, 54, 61, 66, 63, 71], variant: 'area', dot: true, label: 'Visits' } } },
      ),
      entry(
        'bar-chart',
        'Bar chart',
        'BarChart, ChartLegend, niceTicks, formatChartValue',
        'Amounts by category as bars, up or across, one series or several side by side or stacked, on an axis of round numbers. Pointed at, or arrowed through once focused, it reads out each category’s values.',
        'charts/BarChartDemo',
      ),
      entry(
        'line-chart',
        'Line chart',
        'LineChart, ChartLegend',
        'A change over time, or along any numbers, as lines: one series or several with a legend, an area under each, gaps where there’s no value. A crosshair follows the pointer, or the arrows, and reads out each series there.',
        'charts/LineChartDemo',
      ),
    ],
  },
  {
    label: 'Features',
    icon: 'i-lucide-puzzle',
    summary: 'The other entries: docks, trees, dragging, devices and tours.',
    items: [
      entry(
        'docks',
        'Docks',
        '@curlytail/pegboard/docks',
        'Panels docked on either side, as tabs or split, dragged by their heads, floated beside what’s selected, and remembered. On a phone, one at a time in a sheet.',
        'features/docks/DocksDemo',
        {
          full: true,
          api: ['useDocks', 'DockSide', 'DockGroup', 'DockFloating', 'DockDropZones', 'DockPlaceButton', 'DockSheet', 'startPanelDrag'],
        },
      ),
      entry(
        'layer-tree',
        'Layer tree',
        '@curlytail/pegboard/tree',
        'A tree of layers: rows that open and close, one selected, renamed with a double-click, and moved by dragging or with Alt and the arrows. The data is yours to change.',
        'features/tree/LayerTreeDemo',
        { api: ['LayerTree', 'moveNode', 'treeRows', 'stepMove', 'moveTo'] },
      ),
      entry(
        'selection-path',
        'Selection path',
        '@curlytail/pegboard/tree',
        'Where what’s selected is, as breadcrumbs from the top of the tree to it, any one picked to select it; the middle folds into a menu when they don’t fit.',
        'features/tree/SelectionPathDemo',
        { api: ['SelectionPath'] },
      ),
      entry(
        'drag',
        'Drag',
        '@curlytail/pegboard/drag',
        'Drag and drop: a list reordered with a drop line, and a grip that resizes.',
        'features/drag/DragDemo',
        {
          api: ['dragSource', 'dropZone', 'useDraggables', 'useDropTarget', 'DragHandle', 'DropIndicator', 'indicatorFor'],
        },
      ),
      entry(
        'devices',
        'Devices',
        '@curlytail/pegboard/devices',
        'A page on a phone or a tablet, on its side, iOS or Android, tilted and spun.',
        'features/devices/DevicesDemo',
        { full: true, api: ['DeviceFrame', 'IosAppChrome', 'MaterialAppChrome', 'WidthHandle', 'useFitScale'] },
      ),
      entry(
        'tour',
        'Tour',
        '@curlytail/pegboard/tour',
        'A guided tour over the real interface, each step setting up what it points at.',
        'features/tour/TourDemo',
        { api: ['useGuidedTour', 'tourTarget', 'TourCard'] },
      ),
    ],
  },
]

export const ENTRIES: Entry[] = CATALOGUE.flatMap((group) => group.items.map((item) => ({ ...item, group: group.label, groupIcon: group.icon })))
