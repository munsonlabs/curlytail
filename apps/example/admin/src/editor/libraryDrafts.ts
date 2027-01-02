import { computed, ref, shallowRef } from 'vue'
import type { Definition } from '@curlytail/core'
import type { Client } from '@curlytail/sdk/client'

const statusOf = (error: unknown) => (error as { status?: number }).status

/**
 * A library's drafts, read from the studio's API and saved back only when the page says: `missing` says it isn't there
 * yet, and `problem` what the API answered instead.
 */
export function useLibraryDrafts(client: Client, library: string) {
  const saved = shallowRef<readonly Definition[]>()
  const widgets = shallowRef<readonly Definition[]>([])
  const missing = ref(false)
  const problem = ref('')
  const saving = ref(false)
  const changed = computed(() => !!saved.value && JSON.stringify(widgets.value) !== JSON.stringify(saved.value))

  async function load() {
    try {
      saved.value = widgets.value = (await client.drafts(library)) as Definition[]
    } catch (error) {
      if (statusOf(error) === 404) missing.value = true
      else problem.value = (error as Error).message
    }
  }

  async function save() {
    const sent = widgets.value
    saving.value = true
    problem.value = ''
    try {
      await client.saveDrafts(library, [...sent])
      saved.value = sent
    } catch (error) {
      problem.value = (error as Error).message
    } finally {
      saving.value = false
    }
  }

  return { widgets, saved, missing, problem, saving, changed, load, save }
}
