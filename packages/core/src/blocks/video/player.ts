// eslint-disable-next-line typescript/triple-slash-reference -- a package reading core from source has no Vite types, nor this one
/// <reference path="./playerStyle.d.ts" />
import { shallowRef } from 'vue'
import type { Component, ShallowRef } from 'vue'

// Most of what the Video block weighs, and most pages open on none: loaded, with its styles, the first time one draws.
const player = shallowRef<Component>()
let loading: Promise<unknown> | undefined

export function usePlayer(): Readonly<ShallowRef<Component | undefined>> {
  // One that failed is forgotten, so the next video drawn tries again.
  loading ??= Promise.all([import('@munsonlabs/video-player'), import('@munsonlabs/video-player/style')]).then(
    ([{ VideoCard }]) => (player.value = VideoCard),
    (error) => {
      loading = undefined
      console.error("[curlytail] The video player didn't load:", error)
    },
  )
  return player
}
