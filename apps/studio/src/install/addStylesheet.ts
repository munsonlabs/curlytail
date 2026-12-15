/** Once it's on the page, so the entry's blocks draw styled from the start. */
export function addStylesheet(href: string): Promise<void> {
  if (document.querySelector(`link[rel="stylesheet"][href="${CSS.escape(href)}"]`)) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href })
    link.onload = () => resolve()
    link.onerror = () => reject(new Error(`its stylesheet didn't load: ${href}`))
    document.head.append(link)
  })
}
