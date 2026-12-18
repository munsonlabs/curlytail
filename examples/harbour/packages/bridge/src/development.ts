import { reactive } from 'vue'
import type { HeraldBridge, HeraldStory } from './types'

export interface DevelopmentOptions {
  publication?: string
  subscriber?: boolean
  stories?: HeraldStory[]
  open?: (id: string) => void
  track?: (name: string, detail?: Record<string, unknown>) => void
}

// The app without its native side: saves kept on the page, opening and tracking whatever the page gives.
export function developmentBridge({
  publication = 'herald',
  subscriber = false,
  stories = [],
  open = () => {},
  track = () => {},
}: DevelopmentOptions = {}): HeraldBridge {
  const bridge: HeraldBridge = reactive({
    publication,
    subscriber,
    stories,
    saved: new Set<string>(),
    openStory: open,
    toggleSave: (id: string) => {
      if (!bridge.saved.delete(id)) bridge.saved.add(id)
    },
    track,
  })
  return bridge
}
