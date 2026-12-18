import type { HeraldBridge } from 'harbour-bridge'
import type { HeraldLibrary } from '../library'

export interface HeraldCurlytailOptions {
  bridge: HeraldBridge
  install?: string
}

export interface HeraldStyle {
  bridge: HeraldBridge
  library: HeraldLibrary
}
