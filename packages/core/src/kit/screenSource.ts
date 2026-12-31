import { computed, shallowRef } from 'vue'
import { SCREENS, screenFor } from '../layouts/screens'
import type { SetupSource } from '../types'

// The window's size, measured once and followed by one listener for every widget that reads it, for the page's life.
const viewport = shallowRef({ width: 0, height: 0 })
let following = false
function follow() {
  if (following || typeof window === 'undefined') return
  following = true
  const measure = () => (viewport.value = { width: window.innerWidth, height: window.innerHeight })
  measure()
  window.addEventListener('resize', measure)
}

// `screen.*`: the screen a widget's page is on, for a variant to be picked by what its own width can't say. Built into
// every kit, written as `defineSource` would make it.
export const screenSource: SetupSource = {
  id: 'screen',
  label: 'Screen',
  fields: {
    size: { type: 'string', options: SCREENS.map((screen) => screen.id), description: 'Phone, tablet or desktop, by its width' },
    width: { type: 'number', description: 'Its width, in pixels' },
    landscape: { type: 'boolean', description: 'Wider than it’s tall: on its side' },
  },
  setup: () => {
    follow()
    return {
      size: computed(() => screenFor(viewport.value.width).id),
      width: computed(() => viewport.value.width),
      landscape: computed(() => viewport.value.width > viewport.value.height),
    }
  },
}
