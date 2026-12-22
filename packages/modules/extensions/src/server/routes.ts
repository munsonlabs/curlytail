import type { BlockSpec } from '@curlytail/core'
import { isRecord } from '@curlytail/core/definitions'
import { extensionFileType, isExtensionAddress, isExtensionId, isModuleAddress } from '@curlytail/core/extensions'
import { LIBRARY_ID } from '@curlytail/sdk/api'
import { bodyOf, knownLibrary, SANDBOXED_HEADERS, ServerError } from '@curlytail/sdk/server'
import type { ExtensionsRouteContext, ExtensionsRouter, ExtensionsServerOptions } from '../types/index'
import { extensionFiles } from './extensionFiles'
import { fetchedZip } from './fetchedZip'

const MOST_BLOCKS_JSON = 64 * 1024

// Files sent as base64 by path, as their bytes; nothing for what isn't.
function filesOf(sent: unknown): Record<string, Uint8Array> | undefined {
  if (typeof sent !== 'object' || sent === null || Array.isArray(sent)) return undefined
  try {
    return Object.fromEntries(
      Object.entries(sent).map(([path, base64]) => [path, Uint8Array.from(atob(String(base64)), (char) => char.charCodeAt(0))]),
    )
  } catch {
    return undefined
  }
}

const isBlocks = (blocks: unknown): blocks is Record<string, BlockSpec> => isRecord(blocks) && JSON.stringify(blocks).length <= MOST_BLOCKS_JSON

// A webview has its library's extensions, so its id isn't one here.
const known = (context: ExtensionsRouteContext) => knownLibrary(context, { webviews: false })

export function extensionsRoutes(router: ExtensionsRouter, { fetch, onThisMachine }: Required<ExtensionsServerOptions>) {
  router.get('/:library', async (_request, context) =>
    Response.json({ extensions: await extensionFiles(context.store).extensions(await known(context)) }),
  )

  // A build's files, unzipped where it was added, as base64 by path with its manifest, kept as a copy; or a module's
  // address, a dev link, with nothing kept.
  router.post('/:library', async (request, context) => {
    const library = await known(context)
    const body = (await bodyOf(request)) as { url?: unknown; name?: unknown; files?: unknown; manifest?: unknown; from?: unknown }
    const files = extensionFiles(context.store)
    const change = context.store.oneAtATime
    const name = typeof body.name === 'string' ? body.name : undefined
    const by = context.person
    if (isModuleAddress(body.url)) return Response.json({ extensions: await change(files.addDevLink)(library, { url: body.url, name, by }) })
    const sent = filesOf(body.files)
    if (!sent) throw new ServerError('Send its files, unzipped, as base64 by path: { name, files, manifest }.')
    const from = isExtensionAddress(body.from) ? body.from : undefined
    const kept = await change(files.addExtension)(library, { name: name ?? 'extension', files: sent, manifest: body.manifest, from, by })
    return Response.json({ extensions: kept })
  })

  router.post('/:library/fetch', async (request, context) => {
    await known(context)
    const fetched = await fetchedZip(fetch, ((await bodyOf(request)) as { url?: unknown }).url, onThisMachine)
    if (fetched.error) throw new ServerError(fetched.error)
    return new Response(fetched.zip as BodyInit, { headers: { 'Content-Type': 'application/zip' } })
  })

  // What a kept copy's blocks are, as a studio's page found them loading it: a release is checked with them.
  router.put('/:library/:id/blocks', async (request, context) => {
    const library = await known(context)
    const { blocks } = (await bodyOf(request)) as { blocks?: unknown }
    if (!isBlocks(blocks)) throw new ServerError(`Send { blocks: { <type>: <its spec> } }, at most ${MOST_BLOCKS_JSON / 1024} KB.`)
    const change = context.store.oneAtATime(extensionFiles(context.store).saveBlocks)
    return Response.json({ extensions: await change(library, context.params.id!, blocks) })
  })

  router.delete('/:library/:id', async (_request, context) => {
    const library = await known(context)
    const change = context.store.oneAtATime(extensionFiles(context.store).removeExtension)
    return Response.json({ extensions: await change(library, context.params.id!) })
  })
}

// An editor adds an extension, and its scripts and styles run in the pages that load it, so they're served as they are;
// any other file, an SVG say, opened on its own, runs nothing.
const RUN_AS_THEY_ARE = ['text/javascript', 'text/css']

const headersFor = (type: string) => (RUN_AS_THEY_ARE.includes(type) ? { 'X-Content-Type-Options': 'nosniff' } : SANDBOXED_HEADERS)

// A kept copy's files, open to any app: named for what's in them, so kept for good.
export function extensionsPublished(router: ExtensionsRouter) {
  router.get('/:library/extensions/:id/*', async (_request, { params, rest, store }) => {
    const { library = '', id = '' } = params
    const type = extensionFileType(rest)
    if (!LIBRARY_ID.test(library) || !isExtensionId(id) || !type)
      throw new ServerError(`Nothing is published as ${library}/extensions/${id}/${rest}.`, 404)
    const bytes = await store.published(library).storage.readBytes(`extensions/${id}/${rest}`)
    if (bytes === undefined) throw new ServerError(`Nothing is published as ${library}/extensions/${id}/${rest}.`, 404)
    const headers = { 'Content-Type': type, 'Cache-Control': 'public, max-age=31536000, immutable', ...headersFor(type) }
    return new Response(bytes as BodyInit, { headers })
  })
}
