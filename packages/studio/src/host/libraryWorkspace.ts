import { ref } from 'vue'
import { templateOf } from './template'
import type { Client } from '@curlytail/sdk/client'
import type { HostApp, KitFor, LibraryWorkspace } from '@curlytail/editor/host'
import { librarySamples, sampleId, typeOfSample } from './librarySamples'

// The files an app's page reads as a site of its own, made by the app from the library's samples: sent only when changed.
function previewSaver({
  app,
  client,
  library,
  samples,
  whenRead,
}: {
  app: HostApp
  client: Pick<Client, 'savePreview'>
  library: string
  samples: () => unknown[]
  whenRead: () => Promise<void>
}) {
  let saved: string | undefined
  return async function savePreview() {
    if (!app.previewFiles) return
    // With the library's samples unread, it would be made from the kit's, over the library's own.
    try {
      await whenRead()
    } catch {
      return
    }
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
  const template = templateOf(app)
  const own = librarySamples({ client, library, kitSamples, fetching: { headers: samplesHeaders, from: app.samplesFrom }, sampleKey: app.sampleKey })
  return {
    app,
    widgets: template.widgets,
    layouts: template.layouts,
    templateLook: template.look,
    context: app.context,
    samples: own.samples,
    feeds: own.feeds,
    setSamples: own.setSamples,
    setFeeds: own.setFeeds,
    resetSamples: own.resetSamples,
    ownSamples: own.ownSamples,
    sampleKey: app.sampleKey ?? sampleId,
    sampleType: app.sampleType ?? typeOfSample,
    kitSamples,
    // An app's library is part of no other, so draws under no other's look.
    ownerLook: ref({}),
    readOwnerLook: async () => {},
    savePreview: previewSaver({ app, client, library, samples: () => own.samples.value, whenRead: own.whenRead }),
    extensionsRead: kitted.extensionsRead,
    get kit() {
      return kitted.kit.value
    },
  }
}
