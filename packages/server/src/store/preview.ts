import { PREVIEW_FILE } from '../problems/preview'
import type { JsonFiles } from './json'
import { libraryFile } from './places'

export function previewStore({ storage, writeJson }: JsonFiles) {
  // Replaced whole, so a file the app no longer makes goes.
  async function savePreview(id: string, files: Record<string, unknown>) {
    await storage.remove(libraryFile(id, 'preview'))
    for (const [name, value] of Object.entries(files)) await writeJson(libraryFile(id, `preview/${name}`), value)
  }

  const previewFile = async (id: string, name: string) => (PREVIEW_FILE.test(name) ? storage.read(libraryFile(id, `preview/${name}`)) : undefined)

  return { savePreview, previewFile }
}
