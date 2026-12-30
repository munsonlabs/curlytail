import { afterEach, describe, expect, it } from 'vite-plus/test'
import { mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent, h, onMounted } from 'vue'
import { BaseApp, useNarrowScreen, usePageRoom, usePins } from '@/index'

const mounted: VueWrapper[] = []
const windowWidth = window.innerWidth
afterEach(() => {
  mounted.splice(0).forEach((app) => app.unmount())
  window.innerWidth = windowWidth
})

// What a page reads of its room, inside a BaseApp with a panel `pinned` px wide held at its end.
function roomWith(pinned: number) {
  const read: { room?: ReturnType<typeof usePageRoom>; narrow?: ReturnType<typeof useNarrowScreen> } = {}
  const Page = defineComponent({
    setup() {
      const pins = usePins()
      onMounted(() => pins?.hold('end', () => pinned))
      read.room = usePageRoom()
      read.narrow = useNarrowScreen()
      return () => h('p', 'The page')
    },
  })
  mounted.push(mount(() => h(BaseApp, null, () => h(Page))))
  return read
}

describe('the room a page has', () => {
  it('is the window’s, less a panel pinned beside it, so what fits itself to the page fits what’s left', () => {
    window.innerWidth = 1280
    window.dispatchEvent(new Event('resize'))
    const wide = roomWith(0)
    expect(wide.room!.value).toEqual({ left: 0, right: 1280, width: 1280 })
    expect(wide.narrow!.value).toBe(false)
    const squeezed = roomWith(700)
    expect(squeezed.room!.value).toEqual({ left: 0, right: 580, width: 580 })
    expect(squeezed.narrow!.value).toBe(true)
  })
})
