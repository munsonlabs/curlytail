/**
 * Publishes a library's files to the studio's server, under `folder`: one at a time, in the publication's order, so
 * the index goes last and never names a file not there yet. Answers a sentence saying how it went.
 */
export async function publishLibrary({ files }, folder) {
  for (const [name, text] of Object.entries(files)) {
    const answer = await fetch(`/api${folder}${name}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: text }).catch(() => undefined)
    if (!answer) return 'Not published: the server doesn’t answer.'
    if (!answer.ok) return `Not published: the server answered ${answer.status}.`
  }
  return `Published: the app reads ${folder}index.json`
}
