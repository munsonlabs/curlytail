import { readonly, ref } from 'vue'

/** The page, from the address's hash: `#/` the home page, `#/chapter/kits` a chapter. Plain and hand-written. */
const parse = () => {
  const [, kind, slug] = (location.hash.replace(/^#/, '') || '/').split('/')
  return kind === 'chapter' && slug ? { name: 'chapter', slug } : { name: 'home' }
}

const route = ref(parse())

window.addEventListener('hashchange', () => {
  route.value = parse()
  window.scrollTo({ top: 0 })
})

export const useRoute = () => readonly(route)

/** The address of a chapter, for a link's `href`. */
export const chapterHref = (slug) => `#/chapter/${slug}`
