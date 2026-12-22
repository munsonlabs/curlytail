// Told as the element comes within `margin` of the screen, and as it leaves; answers what stops it, or nothing on a
// page with no IntersectionObserver, which does without.
export function watchNear(element: Element, heard: (near: boolean) => void, margin = '900px'): (() => void) | undefined {
  if (typeof IntersectionObserver === 'undefined') return undefined
  const watching = new IntersectionObserver(([entry]) => entry && heard(entry.isIntersecting), { rootMargin: `${margin} 0px` })
  watching.observe(element)
  return () => watching.disconnect()
}
