import type { Router } from 'vue-router'

export interface Shown {
  embedded: boolean
  library?: string
  pages?: readonly string[]
}

// The studio's own Settings, which an embedded studio leaves to the app holding it.
const STUDIO_SETTINGS = ['settings', 'api']

/**
 * Whether the studio shows the page named `name`: with `pages`, only those (and home, without a `library`, as where one's
 * picked); else every page but, embedded, the studio's own Settings.
 */
export function showsPage({ embedded, library, pages }: Shown) {
  if (pages) {
    const listed = library ? pages : ['home', ...pages]
    return (name: string) => listed.includes(name)
  }
  return (name: string) => !embedded || !STUDIO_SETTINGS.includes(name)
}

const openingPage = ({ library, pages }: Shown) => (library ? { name: pages?.[0] ?? 'dashboard', params: { library } } : { name: 'home' })

/** Sends the router from a page the studio doesn't show, or a library other than the one it's kept to, to where it opens. */
export function keepToShown(router: Router, shown: Shown) {
  const shows = showsPage(shown)
  router.beforeEach((to) => {
    const elsewhere = shown.library !== undefined && to.params.library !== shown.library
    return elsewhere || !shows(String(to.name)) ? openingPage(shown) : true
  })
}
