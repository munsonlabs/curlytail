import { CHANNEL_FILES, channelFile } from '@curlytail/sdk/api'
import { ServerError } from '@curlytail/sdk/server'
import type { LibraryIndex } from '@curlytail/core'
import type { ChannelIndex, ChannelName, Channels, Deployment, ReleasesStore } from '../types/index'
import { versionFolder } from './releases'

export const CHANNELS = Object.keys(CHANNEL_FILES) as ChannelName[]

const DEPLOYMENTS = 'deployments.json'

export function deploying(store: ReleasesStore) {
  async function channels(id: string): Promise<Channels> {
    const out: Channels = {}
    for (const channel of CHANNELS) {
      const index = await store.published(id).readJson<ChannelIndex | undefined>(CHANNEL_FILES[channel], undefined)
      if (index?.release) {
        const { release, deployedAt, build, buildLabel } = index
        out[channel] = { release, deployedAt, ...(build && { build }), ...(buildLabel && { buildLabel }) }
      }
    }
    return out
  }

  const deployments = (id: string) => store.library(id).readJson<Deployment[]>(DEPLOYMENTS, [])

  // An index of a release (or one of its webviews, `at` its folder) as a channel has it: its paths from the library's folder.
  const pointedAt = (at: string, index: LibraryIndex, release: number, deployedAt: string): ChannelIndex => ({
    ...index,
    release,
    deployedAt,
    widgets: index.widgets.map((entry) => ({ ...entry, file: at + entry.file })),
    ...(index.layouts && { layouts: at + index.layouts }),
    ...(index.bundle && { bundle: { ...index.bundle, file: at + index.bundle.file } }),
  })

  // Each of the release's webviews on the channel too, `index.<webview>.json`; one the release hasn't got is taken off.
  async function deployWebviews(id: string, channel: ChannelName, number: number, deployedAt: string): Promise<string[]> {
    const files = store.published(id)
    const at = `${versionFolder(number)}/webviews/`
    const webviews = await files.namesUnder(`${versionFolder(number)}/webviews`)
    for (const webview of webviews) {
      const index = await files.readJson<LibraryIndex | undefined>(`${at}${webview}/index.json`, undefined)
      if (index) await files.storage.write(channelFile(channel, webview), JSON.stringify(pointedAt(`${at}${webview}/`, index, number, deployedAt)))
    }
    const before = (await files.readJson<ChannelIndex | undefined>(CHANNEL_FILES[channel], undefined))?.webviews ?? []
    for (const gone of before.filter((webview) => !webviews.includes(webview))) await files.storage.remove(channelFile(channel, gone))
    return webviews
  }

  // Pointing back at an earlier release is a rollback: nothing is written but the channels' indexes and the record.
  async function deploy(id: string, channel: ChannelName, number: number): Promise<void> {
    const at = `${versionFolder(number)}/`
    const index = await store.published(id).readJson<LibraryIndex | undefined>(`${at}index.json`, undefined)
    if (!index) throw new ServerError(`No release ${number} of ${id}.`, 404)
    const deployedAt = new Date().toISOString()
    const webviews = await deployWebviews(id, channel, number, deployedAt)
    const pointed = { ...pointedAt(at, index, number, deployedAt), ...(webviews.length && { webviews }) }
    await store.published(id).storage.write(CHANNEL_FILES[channel], JSON.stringify(pointed))
    await store.library(id).writeJson(DEPLOYMENTS, [{ channel, release: number, deployedAt }, ...(await deployments(id))])
  }

  return { channels, deployments, deploy }
}
