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
 * picked); else every page but, embedded, the studio's own Settings and, with a `library`, home.
 */
export function showsPage({ embedded, library, pages }: Shown) {
  if (pages) {
    const listed = library ? pages : ['home', ...pages]
    return (name: string) => listed.includes(name)
  }
  const hidden = [...(embedded ? STUDIO_SETTINGS : []), ...(library ? ['home'] : [])]
  return (name: string) => !hidden.includes(name)
}

function openingPage({ library, pages }: Shown) {
  if (!library) return { name: 'home' }
  const name = pages?.[0] ?? 'overview'
  return STUDIO_SETTINGS.includes(name) ? { name } : { name, params: { library } }
}

/** Sends the router from a page the studio doesn't show, or a library other than the one it's kept to, to where it opens. */
export function keepToShown(router: Router, shown: Shown) {
  const shows = showsPage(shown)
  router.beforeEach((to) => {
    // A page of no library, home or the studio's own Settings, is never another library's.
    const elsewhere = shown.library !== undefined && typeof to.params.library === 'string' && to.params.library !== shown.library
    return elsewhere || !shows(String(to.name)) ? openingPage(shown) : true
  })
}
