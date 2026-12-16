import { reactive, ref } from 'vue'
import type { Client } from '@curlytail/sdk/client'
import type { StudioSettings } from '@curlytail/editor/host'

export function studioSettings(client: Pick<Client, 'settings' | 'saveSettings'>, { feedUrl }: { feedUrl?: string } = {}): StudioSettings {
  const values = reactive<Record<string, unknown>>({})
  const read = ref(false)
  void client
    .settings()
    .then((saved) => Object.assign(values, saved))
    .catch(() => {})
    .finally(() => (read.value = true))

  async function savePart(name: string, value: unknown) {
    const saved = await client.saveSettings({ ...values, [name]: value })
    Object.assign(values, saved)
    return saved
  }

  const addressOf = (name: string) => (values.addresses as Record<string, string> | undefined)?.[name] || undefined

  return {
    values,
    read,
    part: <Part = unknown>(name: string) => values[name] as Part | undefined,
    savePart,
    addressOf,
    feedAddress: () => addressOf('feed') ?? feedUrl,
    builtFeed: feedUrl,
  }
}
