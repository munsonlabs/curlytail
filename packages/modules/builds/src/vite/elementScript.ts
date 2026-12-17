// The install's `element.js`, written beside `app.json` as it is: plain JavaScript a page loads at an address that never
// changes, which loads the element of whichever version `app.json` says is installed.
export const ELEMENT_SCRIPT = `const install = new URL('./', import.meta.url)
try {
  const answer = await fetch(new URL('app.json', install), { cache: 'no-cache' })
  if (!answer.ok) throw new Error(\`its app.json answered \${answer.status}\`)
  const app = await answer.json()
  const base = new URL(app.base ?? '', install)
  const { define } = await import(new URL('element/build.js', base).href)
  define({ studio: app.studio ?? install.origin, stylesheet: new URL('element/build.css', base).href })
} catch (error) {
  console.error(\`[curlytail] <curlytail-widget> couldn't be loaded from \${install.href}: \${error instanceof Error ? error.message : error}\`)
}
`
