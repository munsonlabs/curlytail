import { hashText, withRequires } from '@curlytail/core/definitions'
import type { LayoutDefinition } from '@curlytail/core'
import type { PublishBody, Release, ReleasesStore, WebviewPublication } from '../types/index'
import { fileHash, lookOf } from './releaseLook'

// Each release's record, in the module's own folder of the library: what readers load is all under published/.
const RECORDS = 'releases'

const recordOf = (number: number) => `${RECORDS}/${number}.json`

const numbersIn = (names: string[]) =>
  names.map((name) => Number(name.replace(/\.json$/, ''))).filter((number) => Number.isInteger(number) && number > 0)

export const versionFolder = (number: number) => `versions/${number}`

export interface Publishing extends Omit<PublishBody, 'build'> {
  build?: string
  buildLabel?: string
}

export function releaseStore(store: ReleasesStore) {
  async function releases(id: string): Promise<Release[]> {
    const kept = store.library(id)
    const read = await Promise.all(
      numbersIn(await kept.namesUnder(RECORDS)).map((number) => kept.readJson<Release | undefined>(recordOf(number), undefined)),
    )
    return read.filter((release): release is Release => !!release).sort((one, other) => other.number - one.number)
  }

  // Past every folder published too, so a library made again under an id never writes over what's out there.
  async function nextNumber(id: string): Promise<number> {
    const [published, kept] = await Promise.all([store.published(id).namesUnder('versions'), releases(id)])
    return Math.max(0, ...numbersIn(published), ...kept.map((release) => release.number)) + 1
  }

  // The widgets' files and the layouts beside them, then the index: what a release, or one of its webviews, is.
  async function writePublication(id: string, folder: string, { publication, layouts }: WebviewPublication, made: object) {
    const files = store.published(id)
    for (const [path, text] of Object.entries(publication.files)) if (path !== 'index.json') await files.storage.write(`${folder}/${path}`, text)
    const laid: LayoutDefinition[] = (layouts ?? []).map((layout) => withRequires(layout, 'layout'))
    const layoutsFile = laid.length ? `layouts.${hashText(JSON.stringify(laid))}.json` : undefined
    if (layoutsFile) await files.storage.write(`${folder}/${layoutsFile}`, JSON.stringify(laid))
    const index = { ...publication.index, ...made, ...(layoutsFile && { layouts: layoutsFile }) }
    await files.storage.write(`${folder}/index.json`, JSON.stringify(index))
    return { index, laid }
  }

  // Its webviews' first: the library's index, written last, is what says a release is whole.
  async function publish(id: string, { note, publication, layouts, webviews = {}, build, buildLabel }: Publishing): Promise<Release> {
    const number = await nextNumber(id)
    const folder = versionFolder(number)
    const made = { ...(build && { build }), ...(build && buildLabel && { buildLabel }) }
    for (const [webview, sent] of Object.entries(webviews)) await writePublication(id, `${folder}/webviews/${webview}`, sent, made)
    const { index, laid } = await writePublication(id, folder, { publication, layouts }, made)
    const release: Release = {
      number,
      publishedAt: index.publishedAt ?? new Date().toISOString(),
      ...(note?.trim() && { note: note.trim() }),
      ...made,
      widgets: index.widgets.map((entry) => ({ id: entry.id, hash: fileHash(entry.file) })),
      ...(laid.length && { layouts: laid.map((layout) => layout.id) }),
      ...(index.extensions?.length && { extensions: index.extensions }),
      ...(Object.keys(webviews).length && { webviews: Object.keys(webviews) }),
      look: lookOf(index, laid),
    }
    await store.library(id).writeJson(recordOf(number), release)
    return release
  }

  return { releases, publish }
}
