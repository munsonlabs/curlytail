/** Saves `data` (text, or a Blob) as a file called `name`, as a link the browser downloads from would. */
export function download(name: string, data: string | Blob, type = 'application/json') {
  const blob = data instanceof Blob ? data : new Blob([data], { type })
  const url = URL.createObjectURL(blob)
  Object.assign(document.createElement('a'), { href: url, download: name }).click()
  URL.revokeObjectURL(url)
}
