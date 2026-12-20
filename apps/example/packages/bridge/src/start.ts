import { nativeBridge } from './native'
import { putOnPage } from './onPage'
import { mountDevtools, rememberedSubscriber } from './development/devtools'
import { mockNative } from './development/mockNative'
import { readRemoteConfig } from './development/remoteConfig'
import type { Bridge, NativeSide } from './types'

export interface StartOptions {
  page?: { exampleNative?: NativeSide; exampleBridge?: Bridge; location: { href: string; search: string }; document?: Document }
  open?: (id: string) => void
}

// In the app, its native side's; in a browser, a pretend one with the stories and editions `readRemoteConfig` reads.
export async function startBridge({
  page = globalThis as unknown as NonNullable<StartOptions['page']>,
  open = () => {},
}: StartOptions = {}): Promise<Bridge> {
  if (page.exampleNative) return putOnPage(nativeBridge(page.exampleNative), page)
  const config = await readRemoteConfig(page.location)
  const native = mockNative({
    publication: config.publication,
    view: config.view,
    subscriber: config.devtools ? rememberedSubscriber(config.subscriber) : config.subscriber,
    stories: config.stories,
    next: config.next,
    editions: config.editions,
    heard: (message) => message.type === 'open' && open(message.id),
  })
  if (config.devtools && page.document) mountDevtools(native, page.document)
  return putOnPage(nativeBridge(native), page)
}
