import { isModuleAddress } from '@curlytail/core/extensions'
import { unzipExtension } from '@curlytail/sdk/extensions'
import { bytesAsBase64 } from '@curlytail/sdk/api'
import type { Requests } from '@curlytail/sdk/client'
import { ServerError } from '@curlytail/sdk/server'
import { extensionPaths } from './paths'
import type { LibraryExtension } from './types/index'

export type Sent = { name: string; zip: Uint8Array } | { url: string; name?: string }

// Unzipped here, so the server only checks and keeps its files: only what a page loads, as base64 by path. One it
// can't keep is refused here as the server would, with its sentence, before anything's sent.
function bundleToSend(name: string, zip: Uint8Array, from?: string) {
  const found = unzipExtension(zip)
  if (found.problem !== undefined) throw new ServerError(`${found.problem}.`, 400)
  const { files, manifest } = found.bundle
  const encoded = Object.fromEntries(Object.entries(files).map(([path, bytes]) => [path, bytesAsBase64(bytes)]))
  return { name, files: encoded, manifest, ...(from && { from }) }
}

const fileName = (url: string) => new URL(url).pathname.split('/').pop() || new URL(url).host

// A zip chosen here, or a zip's address (the server fetches its bytes, as a page can seldom read another site's), or a
// module's address, a dev link: the library's list as it now is.
export async function addExtension({ api, bytes }: Pick<Requests, 'api' | 'bytes'>, library: string, sent: Sent): Promise<LibraryExtension[]> {
  const path = extensionPaths.extensions(library)
  if ('url' in sent && isModuleAddress(sent.url))
    return (await api<{ extensions: LibraryExtension[] }>('POST', path, { url: sent.url, name: sent.name })).extensions
  const zip = 'url' in sent ? await bytes('POST', extensionPaths.fetch(library), { url: sent.url }) : sent.zip
  const name = sent.name ?? fileName((sent as { url: string }).url)
  return (await api<{ extensions: LibraryExtension[] }>('POST', path, bundleToSend(name, zip, 'url' in sent ? sent.url : undefined))).extensions
}
