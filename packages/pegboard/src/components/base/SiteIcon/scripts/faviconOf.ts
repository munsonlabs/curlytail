/** Where a site's icon is: `/favicon.ico` at its address's origin, given its address or its host alone (`example.com`). */
export function faviconOf(url: string) {
  const address = /^[a-z][a-z\d+.-]*:\/\//i.test(url) ? url : `https://${url}`
  try {
    return `${new URL(address).origin}/favicon.ico`
  } catch {
    return undefined
  }
}
