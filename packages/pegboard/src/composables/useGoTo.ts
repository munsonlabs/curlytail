import { getCurrentInstance } from 'vue'
import { routerFollows } from './useRouteLink'

interface Router {
  push: (to: string) => unknown
}

const ON_THIS_SITE = /^\/(?!\/)/

/**
 * Going to an address on the site: through the app's vue-router when it has one, so the page changes without loading
 * again, or as the browser goes otherwise. Called in a component's setup.
 */
export function useGoTo() {
  const router = getCurrentInstance()?.appContext.config.globalProperties.$router as Router | undefined

  const goTo = (to: string) => {
    if (router && ON_THIS_SITE.test(to)) router.push(to)
    else window.location.assign(to)
  }

  /** For a click anywhere in HTML of links (a page's Markdown): one to this site goes through the router. */
  const followLink = (event: MouseEvent) => {
    const link = (event.target as Element | null)?.closest?.('a')
    const href = link?.getAttribute('href')
    if (!router || !href || !ON_THIS_SITE.test(href)) return
    if (!routerFollows(event, link)) return
    event.preventDefault()
    router.push(href)
  }

  return { goTo, followLink }
}
