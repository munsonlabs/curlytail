import { useNotify } from '@curlytail/pegboard'
import { useHost } from '@curlytail/editor/host'

// Made with the component, so the toast saying a library went can still bring it back once its card has gone.
export function useRestoreLibrary() {
  const notify = useNotify()
  const { client, refreshLibraries } = useHost()
  return async function restore(id: string, name: string) {
    try {
      await client.restoreLibrary(id)
      await refreshLibraries()
      notify(`${name} is back`)
      return true
    } catch (error) {
      notify.failed(error)
      return false
    }
  }
}
