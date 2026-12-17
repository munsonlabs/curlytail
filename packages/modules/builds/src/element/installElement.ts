import type { Kit } from '@curlytail/core'
import { defineLayoutElement, defineWidgetElement } from '@curlytail/core/element'
import { apiPaths, CHANNEL_FILES, channelFile, type Channel } from '@curlytail/sdk/api'

export interface ElementApp {
  kit: Kit
  context?: unknown
}

export interface Install {
  studio: string
  stylesheet: string
}

const isChannel = (channel: string): channel is Channel => channel in CHANNEL_FILES

// A channel the studio hasn't got is what's live.
export const indexAt =
  (studio: string) =>
  ({ library, channel }: { library: string; channel: string }): string =>
    `${studio.replace(/\/+$/, '')}${apiPaths.published(`${library}/${channelFile(isChannel(channel) ? channel : 'live')}`)}`

export function defineInstallElement(app: ElementApp, { studio, stylesheet }: Install): void {
  const options = { kit: app.kit, context: app.context, indexFor: indexAt(studio), stylesheet }
  defineWidgetElement(options)
  defineLayoutElement(options)
}
