// Each release's record, in the module's own folder of the library: what apps load is all under published/.
const RECORDS = 'releases'

const recordOf = (number) => `${RECORDS}/${number}.json`

export const versionFolder = (number) => `versions/${number}`

const numbersIn = (names) => names.map((name) => Number(name.replace(/\.json$/, ''))).filter((number) => Number.isInteger(number) && number > 0)

// A widget's file is named by its content's hash (`widgets/card.k3x9a.json`): the same widget, the same hash.
const fileHash = (file) => /\.([a-z0-9]+)\.json$/.exec(file)?.[1] ?? file

/** A library's releases, newest first, and publishing the next. */
export function releaseStore(store) {
  async function releases(id) {
    const kept = store.library(id)
    const read = await Promise.all(numbersIn(await kept.namesUnder(RECORDS)).map((number) => kept.readJson(recordOf(number), undefined)))
    return read.filter(Boolean).sort((one, other) => other.number - one.number)
  }

  // Past every folder published too, so a library made again under an id never writes over what's out there.
  async function nextNumber(id) {
    const [published, kept] = await Promise.all([store.published(id).namesUnder('versions'), releases(id)])
    return Math.max(0, ...numbersIn(published), ...kept.map((release) => release.number)) + 1
  }

  // The widgets' files first, the index last: a folder with an index is a whole release.
  async function publish(id, { publication, note }) {
    const number = await nextNumber(id)
    const folder = versionFolder(number)
    const files = store.published(id).storage
    for (const [path, text] of Object.entries(publication.files)) if (path !== 'index.json') await files.write(`${folder}/${path}`, text)
    await files.write(`${folder}/index.json`, JSON.stringify(publication.index))
    const release = {
      number,
      publishedAt: publication.index.publishedAt ?? new Date().toISOString(),
      ...(note?.trim() && { note: note.trim() }),
      widgets: publication.index.widgets.map((entry) => ({ id: entry.id, hash: fileHash(entry.file) })),
    }
    await store.library(id).writeJson(recordOf(number), release)
    return release
  }

  return { releases, publish }
}
