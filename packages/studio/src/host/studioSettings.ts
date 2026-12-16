import { reactive, ref } from 'vue'
import type { Client } from '@curlytail/sdk/client'
import type { StudioSettings } from '@curlytail/editor/host'

// A part is saved with every other as they were read, so with none read, saving one would write the rest over.
const NOT_READ = "The studio's settings couldn't be read, so nothing is saved over them: reload to try again."

export function studioSettings(client: Pick<Client, 'settings' | 'saveSettings'>, { pageUrl }: { pageUrl?: string } = {}): StudioSettings {
  const values = reactive<Record<string, unknown>>({})
  const read = ref(false)
  const readProblem = ref<string>()
  void client
    .settings()
    .then((saved) => Object.assign(values, saved))
    .catch((error: Error) => (readProblem.value = `${NOT_READ} ${error.message}`))
    .finally(() => (read.value = true))

  async function savePart(name: string, value: unknown): Promise<void> {
    if (!read.value || readProblem.value) throw new Error(NOT_READ)
    const saved = await client.saveSettings({ ...values, [name]: value })
    // Only the part saved: every other is as it was, and a form editing one keeps what's typed but not saved.
    values[name] = saved[name]
  }

  const addressOf = (name: string) => (values.addresses as Record<string, string> | undefined)?.[name] || undefined

  return {
    values,
    read,
    readProblem,
    part: <Part = unknown>(name: string) => values[name] as Part | undefined,
    savePart,
    addressOf,
    pageAddress: () => addressOf('page') ?? pageUrl,
    builtPage: pageUrl,
  }
}
