import { CHANNEL_FILES } from '@curlytail/sdk/api'
import { ServerError } from '@curlytail/sdk/server'
import type { LibraryIndex } from '@curlytail/core'
import type { ChannelIndex, ChannelName, Channels, Deployment, ReleasesStore } from '../types/index'
import { versionFolder } from './releases'

export const CHANNELS = Object.keys(CHANNEL_FILES) as ChannelName[]

// Up to this much JSON, every widget is in a channel's index itself, so an app draws its first screen after one
// request; past it, each stays a file of its own, asked for as it's drawn.
export const MOST_INLINE = 200_000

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

  // Each file stays, so a loader reading only paths still finds it; one reading `definition` asks for nothing more.
  async function withContents(id: string, index: ChannelIndex): Promise<ChannelIndex> {
    const texts = await Promise.all(index.widgets.map((entry) => store.published(id).storage.read(entry.file)))
    const size = texts.reduce((sum, text) => sum + (text?.length ?? 0), 0)
    if (size > MOST_INLINE || texts.some((text) => text === undefined)) return index
    return { ...index, widgets: index.widgets.map((entry, at) => ({ ...entry, definition: JSON.parse(texts[at]!) })) }
  }

  // Pointing back at an earlier release is a rollback: nothing is written but the channel's index and the record.
  async function deploy(id: string, channel: ChannelName, number: number): Promise<void> {
    const at = `${versionFolder(number)}/`
    const index = await store.published(id).readJson<LibraryIndex | undefined>(`${at}index.json`, undefined)
    if (!index) throw new ServerError(`No release ${number} of ${id}.`, 404)
    const deployedAt = new Date().toISOString()
    const pointed: ChannelIndex = {
      ...index,
      release: number,
      deployedAt,
      widgets: index.widgets.map((entry) => ({ ...entry, file: at + entry.file })),
      ...(index.layouts && { layouts: at + index.layouts }),
    }
    await store.published(id).storage.write(CHANNEL_FILES[channel], JSON.stringify(await withContents(id, pointed)))
    await store.library(id).writeJson(DEPLOYMENTS, [{ channel, release: number, deployedAt }, ...(await deployments(id))])
  }

  return { channels, deployments, deploy }
}
