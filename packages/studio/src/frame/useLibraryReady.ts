import { type Ref, computed, ref, watch } from 'vue'
import type { Host } from '@curlytail/editor/host'

// A library's page draws with its app's kit, its own blocks added: it waits for the app, and for them, once a library.
// A page of no library waits only for the list of them: what it draws of an app comes in as the app does.
export function useLibraryReady(host: Host, library: Ref<string | undefined>) {
  const listRead = ref(false)
  const appRead = ref(false)
  void host
    .refreshLibraries()
    .catch(() => {})
    .finally(() => (listRead.value = true))
  void host.readApp().finally(() => (appRead.value = true))
  const extended = ref(new Set<string>())
  const libraryApp = computed(() => (library.value ? host.appOf(library.value) : undefined))
  watch(
    [appRead, library, libraryApp],
    async ([read, id, app]) => {
      if (!read || !id || !app || extended.value.has(id)) return
      await host.workspaceFor(id)?.extensionsRead
      extended.value = new Set(extended.value).add(id)
    },
    { immediate: true },
  )
  const ready = computed(() => {
    if (!library.value) return listRead.value
    return listRead.value && appRead.value && !host.appWaiting(library.value) && (!libraryApp.value || extended.value.has(library.value))
  })
  const appMissing = computed(() => ready.value && !!library.value && !libraryApp.value)
  return { ready, appMissing }
}
