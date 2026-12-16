import { ServerError } from '@curlytail/sdk/server'
import type { JsonFiles } from './json'
import { libraryFile } from './places'

const PREVIEW_FILE = /^[a-z0-9][a-z0-9_-]{0,62}\.json$/

const MOST_PREVIEW_FILES = 20

function previewFilesProblem(files: unknown): string | undefined {
  if (!files || typeof files !== 'object' || Array.isArray(files)) return 'Send { files: { "<name>.json": … } }.'
  const names = Object.keys(files)
  if (names.length > MOST_PREVIEW_FILES) return `A preview has at most ${MOST_PREVIEW_FILES} files.`
  const badName = names.find((name) => !PREVIEW_FILE.test(name))
  if (badName) return `"${badName}" isn't a preview file's name: lowercase letters, digits, dashes and underscores, ending in .json.`
}

export function previewStore({ storage, writeJson }: JsonFiles) {
  // Replaced whole, so a file the app no longer makes goes.
  async function savePreview(id: string, files: unknown) {
    const problem = previewFilesProblem(files)
    if (problem) throw new ServerError(problem)
    await storage.remove(libraryFile(id, 'preview'))
    for (const [name, value] of Object.entries(files as Record<string, unknown>)) await writeJson(libraryFile(id, `preview/${name}`), value)
  }

  const previewFile = async (id: string, name: string) => (PREVIEW_FILE.test(name) ? storage.read(libraryFile(id, `preview/${name}`)) : undefined)

  return { savePreview, previewFile }
}
