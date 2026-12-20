import { onBeforeUnmount, onMounted, watch, type Ref } from 'vue'

// Shown once its element is near the screen, at once where nothing can tell; again when the service comes or goes
// after it's drawn (a reader turning ads off). `show` answers how to stop it, or nothing when it can't yet.
export function useShownWhenSeen(element: Ref<HTMLElement | undefined>, service: () => unknown, show: () => (() => void) | undefined) {
  let stop: (() => void) | undefined
  let seen: IntersectionObserver | undefined

  const start = () => (stop ??= show())

  function stopAll() {
    seen?.disconnect()
    seen = undefined
    stop?.()
    stop = undefined
  }

  function watchForView() {
    if (!service() || !element.value) return
    if (typeof IntersectionObserver === 'undefined') return void start()
    seen = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      seen?.disconnect()
      seen = undefined
      start()
    })
    seen.observe(element.value)
  }

  onMounted(watchForView)
  watch(service, () => {
    stopAll()
    watchForView()
  })
  onBeforeUnmount(stopAll)
}
