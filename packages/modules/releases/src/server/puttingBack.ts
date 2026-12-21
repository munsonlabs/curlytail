import { ServerError } from '@curlytail/sdk/server'
import type { Definition } from '@curlytail/core'
import { keepingTemplate } from '@curlytail/core/definitions'
import type { Release, ReleasesStore, WidgetVersion } from '../types/index'
import { releaseReading } from './releaseReading'
import { widgetVersions } from './widgetVersions'

// A release's extensions as it names them, `extensions/<id>/`: the kept copies' ids.
const keptCopiesOf = (extensions: readonly string[] = []) => extensions.flatMap((path) => /^extensions\/([^/]+)\/$/.exec(path)?.[1] ?? [])

// What apps load doesn't change: a release, or one widget's version of it, is put back in the drafts to work from.
// The drafts are saved at the revision read with them, so one saved meanwhile is refused rather than lost: they can't
// take a turn of the store's, as their saves take turns of their own.
export function puttingBack(store: ReleasesStore, releases: (id: string) => Promise<Release[]>) {
  const { releaseOf } = releaseReading(store)
  const draftsRevision = async (id: string) => (await store.revisions(id)).drafts

  // With the names of the extensions it took off the library's list, which putting the drafts back again doesn't bring.
  async function restore(
    id: string,
    number: number,
    restoreExtensions?: (kept: string[]) => Promise<string[]>,
  ): Promise<{ widgets: Definition[]; extensionsTakenOff: string[] }> {
    const { index, widgets: published, layouts } = await releaseOf(id, number)
    const revision = await draftsRevision(id)
    const drafts = new Map(((await store.drafts(id)) as Definition[]).map((draft) => [draft.id, draft]))
    const widgets = published.map((widget) => keepingTemplate(drafts.get(widget.id), widget))
    await store.newHistoryStep(id)
    await store.saveDrafts(id, widgets, revision)
    await store.saveTheme(id, (index.vars ?? {}) as Record<string, unknown>)
    await store.saveLayouts(id, layouts)
    await store.saveIcons(id, (index.icons ?? {}) as Record<string, unknown>)
    const extensionsTakenOff = (await restoreExtensions?.(keptCopiesOf(index.extensions))) ?? []
    return { widgets, extensionsTakenOff }
  }

  // Newest first: each content it was published with, numbered in order, with the release it was first in, and
  // whether it's the one live.
  async function versionsOf(id: string, widget: string, live?: number): Promise<WidgetVersion[]> {
    const list = await releases(id)
    const liveHash = list.find((release) => release.number === live)?.widgets.find((each) => each.id === widget)?.hash
    const versions = [...(widgetVersions(list).get(widget) ?? [])].map(([hash, { version, release }]) => ({
      version,
      release: release.number,
      publishedAt: release.publishedAt,
      ...(hash === liveHash && { live: true }),
    }))
    return versions.reverse()
  }

  async function version(id: string, widget: string, number: number): Promise<{ version: WidgetVersion; definition: Definition }> {
    const found = (await versionsOf(id, widget)).find((each) => each.version === number)
    const definition = found && (await releaseOf(id, found.release)).widgets.find((each) => each.id === widget)
    if (!found || !definition) throw new ServerError(`No version ${number} of ${widget}.`, 404)
    return { version: found, definition }
  }

  // In its place among the drafts, or at the end for one deleted since.
  async function rollback(id: string, widget: string, number: number): Promise<Definition[]> {
    const { definition } = await version(id, widget, number)
    const revision = await draftsRevision(id)
    const drafts = (await store.drafts(id)) as Definition[]
    const at = drafts.findIndex((each) => each.id === widget)
    const next = at < 0 ? [...drafts, definition] : drafts.with(at, keepingTemplate(drafts[at], definition))
    await store.saveDrafts(id, next, revision)
    return next
  }

  return { restore, versionsOf, version, rollback }
}
