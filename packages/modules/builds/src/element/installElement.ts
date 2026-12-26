import type { Kit } from '@curlytail/core'
import { defineLayoutElement, defineWidgetElement } from '@curlytail/core/element'
import { apiPaths, CHANNEL_FILES, channelFile, fillPath, PATHS, type Channel } from '@curlytail/sdk/api'

export interface ElementApp {
  kit: Kit
  context?: unknown
}

export interface Install {
  studio: string
  stylesheet: string
}

const isChannel = (channel: string): channel is Channel => channel in CHANNEL_FILES

const withoutSlash = (studio: string) => studio.replace(/\/+$/, '')

// A channel the studio hasn't got is what's live.
const indexAt =
  (studio: string) =>
  ({ library, channel }: { library: string; channel: string }): string =>
    `${withoutSlash(studio)}${apiPaths.published(`${library}/${channelFile(isChannel(channel) ? channel : 'live')}`)}`

const fontsAt = (studio: string) => (library: string) => `${withoutSlash(studio)}${fillPath(PATHS.publishedFontsCss, { library })}`

export function defineInstallElement(app: ElementApp, { studio, stylesheet }: Install): void {
  const options = { kit: app.kit, context: app.context, indexFor: indexAt(studio), fontsFor: fontsAt(studio), stylesheet }
  defineWidgetElement(options)
  defineLayoutElement(options)
}
