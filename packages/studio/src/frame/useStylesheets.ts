import { type MaybeRefOrGetter, onScopeDispose, toValue, watch } from 'vue'

export function useStylesheets(urls: MaybeRefOrGetter<readonly string[]>) {
  const links = new Map<string, HTMLLinkElement>()
  watch(
    () => toValue(urls),
    (wanted) => {
      for (const [href, link] of links) {
        if (wanted.includes(href)) continue
        link.remove()
        links.delete(href)
      }
      for (const href of wanted) {
        if (links.has(href)) continue
        const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href })
        links.set(href, link)
        document.head.append(link)
      }
    },
    { immediate: true },
  )
  onScopeDispose(() => links.forEach((link) => link.remove()))
}
