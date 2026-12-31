import { tourTarget, useGuidedTour } from '@curlytail/pegboard/tour'
import type { GuidedTourStep } from '@curlytail/pegboard/tour'
import type { Editor } from '../types'

const SEEN = 'curlytail-editor:tour-seen'

const focusedFrame = () => document.querySelector('[data-frame-focused]')

const welcome: GuidedTourStep[] = [
  {
    title: 'Welcome to the editor',
    body: 'A minute’s look at each part of it, on your own widget. Skip it whenever you like.',
  },
  {
    target: focusedFrame,
    side: 'right',
    title: 'Your widget, live',
    body: 'Drawn on a sample it takes, through your app’s own kit: Sample picks which, Frames draws several side by side. What you see here is what ships.',
  },
]

const bars: GuidedTourStep[] = [
  {
    target: tourTarget('identity'),
    side: 'bottom',
    title: 'Which widget',
    body: 'Its name is its menu: find another, or move this one in the order they’re tried.',
  },
  {
    target: tourTarget('viewport'),
    side: 'bottom',
    title: 'Width, light and dark',
    body: 'The width it’s drawn at, and whether it’s light, dark or as the page is.',
  },
  {
    target: tourTarget('preview'),
    side: 'top',
    title: 'How it’s drawn',
    body: 'Select or Try, what it asked of the app, the frames side by side, the sample, and who’s reading.',
    tips: ['V selects, H tries'],
  },
  {
    target: tourTarget('panels'),
    side: 'top',
    title: 'Panels',
    body: 'Theme, Icons, the JSON and the rest are in one menu. Theme holds the kit’s design tokens: a widget overrides one there, and every block follows.',
    tips: ['Each has its key: T opens Theme'],
  },
  {
    target: tourTarget('issues'),
    side: 'bottom',
    title: 'Always valid',
    body: 'A tick means it draws as written. Otherwise each issue is listed, and clicking one takes you to it.',
    tips: ['Undo and redo sit beside it: ⌘Z and ⇧⌘Z'],
  },
  {
    title: 'Everything from the keyboard',
    body: 'Jump to any widget, or run anything the editor does.',
    tips: ['⌘K opens it from anywhere', '? lists every key'],
  },
  {
    target: tourTarget('help'),
    side: 'bottom',
    title: 'That’s the editor',
    body: 'Start by clicking something in your widget. The tour’s here again whenever you want it.',
  },
]

export function useEditorTour(editor: Editor, { autoStart }: { autoStart: boolean }) {
  let picked: string | undefined
  return useGuidedTour(() => [...welcome, ...editor.fromPlugins('tour'), ...bars], {
    storageKey: SEEN,
    autoStart,
    onStart: () => {
      picked = editor.selectedNode?.id
      for (const dialog of Object.keys(editor.open) as (keyof typeof editor.open)[]) editor.open[dialog] = false
    },
    // A plugin's step may pick something to show it; what the person had picked is theirs again after.
    onEnd: () => editor.selectNode(picked),
  })
}
