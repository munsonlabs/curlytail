import type { Definition, IconSet, LayoutDefinition, TokenValues } from '@curlytail/core'
import { discardable, iconsChangedSince, layoutsChangedSince, themeChangedSince } from './changes'

export type LiveStatus = { label: 'Live'; color: 'success' } | { label: 'Changed'; color: 'warning' } | { label: 'Not live'; color: 'neutral' }

export function liveStatus(live: readonly Definition[], draft: Definition): LiveStatus {
  if (!live.some((widget) => widget.id === draft.id)) return { label: 'Not live', color: 'neutral' }
  return discardable(draft, live).live ? { label: 'Changed', color: 'warning' } : { label: 'Live', color: 'success' }
}

export const notLiveAsDrafted = (live: readonly Definition[], drafts: readonly Definition[]) =>
  drafts.filter((draft) => liveStatus(live, draft).label !== 'Live')

export type Part = 'layouts' | 'theme' | 'icons' | 'webviews' | 'app'

const PARTS: Record<Part, { name: string; pill: string; icon: string }> = {
  layouts: { name: 'the layouts', pill: 'Layouts changed', icon: 'i-lucide-layout-panel-left' },
  theme: { name: 'the theme', pill: 'Theme changed', icon: 'i-lucide-palette' },
  icons: { name: 'the icons', pill: 'Icons changed', icon: 'i-lucide-smile' },
  webviews: { name: 'the webviews', pill: 'Webviews changed', icon: 'i-lucide-app-window' },
  app: { name: 'the app’s new version', pill: 'App changed', icon: 'i-lucide-package' },
}

export type ChangedParts = Partial<Record<Part, boolean>>

const changedNames = (parts: ChangedParts) => (Object.keys(PARTS) as Part[]).filter((part) => parts[part])

const listed = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`)

// The first few by name, then how many more: "Card, Row, Hero and 31 more".
function namesOf(changed: readonly Definition[]) {
  const names = changed.map((draft) => draft.name ?? draft.id)
  return names.length <= 4 ? listed(names) : `${names.slice(0, 3).join(', ')} and ${names.length - 3} more`
}

// `onPreview`, the release on Preview when it's the drafts as they are: nothing more to publish, only to make live.
export function draftsStage(changed: readonly Definition[], parts: ChangedParts, onPreview?: number) {
  if (onPreview) return { title: 'Published', detail: `Release ${onPreview}, on Preview, is the drafts as they are.`, toPublish: false }
  const others = listed(changedNames(parts).map((part) => PARTS[part].name))
  if (changed.length) return { title: 'Ready to publish', detail: others ? `${namesOf(changed)}, and ${others}` : namesOf(changed), toPublish: true }
  if (others)
    return { title: 'Ready to publish', detail: `${others[0]!.toUpperCase()}${others.slice(1)}: the widgets are what’s live.`, toPublish: true }
  return { title: 'Up to date', detail: 'The drafts are what’s live.', toPublish: false }
}

export interface Pill {
  label: string
  icon: string
  color: 'success' | 'warning' | 'neutral'
}

export function livePills(release: number | undefined, changed: number, parts: ChangedParts): Pill[] {
  return [
    release
      ? { label: `Release ${release} live`, icon: 'i-lucide-radio', color: 'success' }
      : { label: 'Nothing live yet', icon: 'i-lucide-radio', color: 'neutral' },
    ...(changed ? [{ label: `${changed} not live as drafted`, icon: 'i-lucide-pencil', color: 'warning' as const }] : []),
    ...changedNames(parts).map((part) => ({ label: PARTS[part].pill, icon: PARTS[part].icon, color: 'warning' as const })),
  ]
}

export interface LiveLook {
  vars: TokenValues
  icons: IconSet | Record<string, never>
  layouts: readonly LayoutDefinition[]
  webviews?: Record<string, readonly Definition[]>
}

// Whether a webview's drafts aren't what a channel has of it: a widget changed, added or gone.
const differs = (released: readonly Definition[], drafted: readonly Definition[]) =>
  notLiveAsDrafted(released, drafted).length > 0 || released.length !== drafted.length

// Whether any of a library's webviews has drafts that aren't what a channel has of it.
export const webviewsChangedSince = (released: Record<string, readonly Definition[]> = {}, drafted: Record<string, readonly Definition[]>) =>
  Object.entries(drafted).some(([id, widgets]) => differs(released[id] ?? [], widgets))

// `app`: another build installed than the one what's live was made for is a reason to publish again, for it.
export function changedParts(
  live: LiveLook,
  drafted: {
    vars?: object
    icons?: object
    layouts?: readonly LayoutDefinition[]
    webviews?: Record<string, readonly Definition[]>
    app?: { edited?: string; made?: string }
  },
): ChangedParts {
  return {
    theme: themeChangedSince(live.vars, drafted.vars),
    icons: iconsChangedSince(live.icons, drafted.icons),
    ...(drafted.layouts && { layouts: layoutsChangedSince(live.layouts, drafted.layouts) }),
    ...(drafted.webviews && { webviews: webviewsChangedSince(live.webviews, drafted.webviews) }),
    ...(drafted.app?.made && drafted.app.edited && { app: drafted.app.made !== drafted.app.edited }),
  }
}

// Whether the drafts are what's on a channel: its widgets, look, icons and layouts.
export function draftsAre(
  channel: LiveLook & { widgets: readonly Definition[] },
  drafted: {
    widgets: readonly Definition[]
    vars?: object
    icons?: object
    layouts?: readonly LayoutDefinition[]
    webviews?: Record<string, readonly Definition[]>
  },
): boolean {
  const parts = changedParts(channel, drafted)
  return (
    !notLiveAsDrafted(channel.widgets, drafted.widgets).length &&
    drafted.widgets.length === channel.widgets.length &&
    !Object.values(parts).some(Boolean)
  )
}
