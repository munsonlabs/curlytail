import { LIBRARY_ID } from '@curlytail/sdk/api'

export function newLibraryProblem(id: string, libraries: readonly { id: string }[]): string | undefined {
  if (!id) return undefined
  if (!LIBRARY_ID.test(id)) return 'An id is lowercase letters, digits and dashes, starting with a letter or digit.'
  if (libraries.some((library) => library.id === id)) return `There’s already a library “${id}”: pick another id.`
  return undefined
}

export const startWithNote = (fromTemplate: boolean, count: number) =>
  fromTemplate ? `${count} widget${count === 1 ? '' : 's'} to change and add to.` : 'No widgets: make your own. The template can be applied later.'
