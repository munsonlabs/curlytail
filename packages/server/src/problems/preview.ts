import { isObject } from './values'

export const PREVIEW_FILE = /^[a-z0-9][a-z0-9_-]{0,62}\.json$/

const MOST_PREVIEW_FILES = 20

export function previewFilesProblem(files: unknown): string | undefined {
  if (!isObject(files)) return 'Send { files: { "<name>.json": … } }.'
  const names = Object.keys(files)
  if (names.length > MOST_PREVIEW_FILES) return `A preview has at most ${MOST_PREVIEW_FILES} files.`
  const badName = names.find((name) => !PREVIEW_FILE.test(name))
  if (badName) return `"${badName}" isn't a preview file's name: lowercase letters, digits, dashes and underscores, ending in .json.`
}
