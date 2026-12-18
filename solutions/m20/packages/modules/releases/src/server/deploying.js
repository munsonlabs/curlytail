import { CHANNEL_FILES } from '@curlytail/sdk/api'
import { ServerError } from '@curlytail/sdk/server'
import { versionFolder } from './releases.js'

export const CHANNELS = Object.keys(CHANNEL_FILES)

const DEPLOYMENTS = 'deployments.json'

/** Where a library's channels point, every time one was pointed, and pointing one at a release. */
export function deploying(store) {
  async function channels(id) {
    const out = {}
    for (const channel of CHANNELS) {
      const index = await store.published(id).readJson(CHANNEL_FILES[channel], undefined)
      if (index?.release) out[channel] = { release: index.release, deployedAt: index.deployedAt }
    }
    return out
  }

  const deployments = (id) => store.library(id).readJson(DEPLOYMENTS, [])

  // The release's index, its paths from the library's folder, so an app reading the channel finds the release's files.
  // Pointing back at an earlier release is a rollback: nothing is written but this index and the record.
  async function deploy(id, channel, number) {
    const at = `${versionFolder(number)}/`
    const index = await store.published(id).readJson(`${at}index.json`, undefined)
    if (!index) throw new ServerError(`No release ${number} of ${id}.`, 404)
    const deployedAt = new Date().toISOString()
    const pointed = { ...index, release: number, deployedAt, widgets: index.widgets.map((entry) => ({ ...entry, file: at + entry.file })) }
    await store.published(id).storage.write(CHANNEL_FILES[channel], JSON.stringify(pointed))
    await store.library(id).writeJson(DEPLOYMENTS, [{ channel, release: number, deployedAt }, ...(await deployments(id))])
  }

  return { channels, deployments, deploy }
}
