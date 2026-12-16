import { ref } from 'vue'
import { templateOf } from '@curlytail/editor'
import type { Client } from '@curlytail/sdk/client'
import type { HostApp, KitFor, LibraryWorkspace } from '@curlytail/editor/host'
import { librarySamples } from './librarySamples'

// The files an app's page reads as a site of its own, made by the app from the library's samples: sent only when changed.
function previewSaver({
  app,
  client,
  library,
  samples,
  read,
}: {
  app: HostApp
  client: Pick<Client, 'savePreview'>
  library: string
  samples: () => unknown[]
  read: Promise<void>
}) {
  let saved: string | undefined
  return async function savePreview() {
    if (!app.previewFiles) return
    await read
    const files = app.previewFiles({ library, samples: samples() })
    const text = JSON.stringify(files)
    if (text === saved) return
    saved = text
    await client.savePreview(library, files).catch((error: unknown) => {
      saved = undefined
      console.error('[curlytail] The preview’s files weren’t saved:', error)
    })
  }
}

export function libraryWorkspace({
  app,
  client,
  library,
  kitted,
  samplesHeaders,
}: {
  app: HostApp
  client: Client
  library: string
  kitted: KitFor
  samplesHeaders?: Record<string, string>
}): LibraryWorkspace {
  const kitSamples = app.samples ?? []
  const own = librarySamples({ client, library, kitSamples, fetching: { headers: samplesHeaders, from: app.samplesFrom }, sampleKey: app.sampleKey })
  const read = own.readSamples()
  return {
    app,
    library,
    client,
    ...templateOf(app),
    context: app.context,
    samples: own.samples,
    feeds: own.feeds,
    readSamples: () => read,
    setSamples: own.setSamples,
    setFeeds: own.setFeeds,
    pasteSamples: own.pasteSamples,
    ownSamples: own.ownSamples,
    sampleKey: app.sampleKey ?? ((sample) => (sample as { id?: unknown } | undefined)?.id),
    kitSamples,
    layoutSamples: [],
    // An app's library follows no other library's look: a webview's follows its library's.
    look: ref({}),
    readLook: async () => {},
    savePreview: previewSaver({ app, client, library, samples: () => own.samples.value, read }),
    extensionsRead: kitted.extensionsRead,
    get kit() {
      return kitted.kit.value
    },
  }
}
