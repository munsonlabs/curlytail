import { ref } from 'vue'
import type { Definition, IconSet, Kit, LayoutDefinition, TokenValues } from '@curlytail/core'
import { hasErrors, validateDefinition, withComponents } from '@curlytail/core/editing'
import type { Channel } from '@curlytail/sdk/api'
import type { Client } from '@curlytail/sdk/client'
import { useNotify, useToaster } from '@curlytail/pegboard'
import { type ReleasesService, deployedToast } from './service'

export interface Edited {
  widgets: Definition[]
  vars?: TokenValues
  icons?: IconSet
}

interface PublishOptions {
  releases: ReleasesService
  client: Client
  library: string
  kit: () => Kit
}

// Publishing a library wherever it's published from: its drafts as the next release, checked first, with its layouts,
// look and icons, put on Preview; then made live from the toast. `edited` is what an editor has open, else it's what the server has.
export function usePublish({ releases, client, library, kit }: PublishOptions) {
  const toast = useToaster()
  const notify = useNotify()
  const publishing = ref(false)

  async function toChannel(number: number, channel: Channel) {
    try {
      toast.add(deployedToast(number, channel, await releases.deploy(number, channel, library)))
    } catch (error) {
      notify.failed(error)
    }
  }

  const drafted = async (edited?: Edited): Promise<Edited & { layouts: LayoutDefinition[] }> => {
    const [widgets, vars, icons, layouts] = await Promise.all([
      edited?.widgets ?? (client.drafts(library) as Promise<Definition[]>),
      edited?.vars ?? (client.theme(library) as Promise<TokenValues>),
      edited?.icons ?? (client.icons(library) as Promise<IconSet>),
      client.layouts(library).catch(() => null) as Promise<LayoutDefinition[] | null>,
    ])
    return { widgets, vars, icons, layouts: layouts ?? [] }
  }

  async function publish(note = '', edited?: Edited) {
    if (publishing.value) return undefined
    publishing.value = true
    try {
      const { widgets, vars, icons, layouts } = await drafted(edited)
      const drawnWith = withComponents(kit(), widgets)
      const broken = widgets.filter((widget) => hasErrors(validateDefinition(drawnWith, widget)))
      if (broken.length) {
        toast.add({
          title: `Fix ${broken.map((widget) => widget.name ?? widget.id).join(', ')} first`,
          ...(!edited && { description: 'Open the studio to see what.' }),
          color: 'error',
          icon: 'i-lucide-circle-alert',
        })
        return undefined
      }
      const webviews = await releases.webviewParts(library)
      if (webviews.problem !== undefined) {
        toast.add({ title: 'Nothing was published', description: webviews.problem, color: 'error', icon: 'i-lucide-app-window' })
        return undefined
      }
      const release = await releases.clientFor(library).publish(library, { widgets, note, layouts, vars, icons, webviews: webviews.parts })
      // On Preview first, to try before readers get it.
      const said = await releases.deploy(release.number, 'preview', library)
      toast.add({
        title: `Published release ${release.number}, on Preview`,
        description: said ?? 'Try it there: readers get it once it’s live.',
        icon: 'i-lucide-eye',
        actions: [{ label: 'Make it live', icon: 'i-lucide-radio', onClick: () => void toChannel(release.number, 'live') }],
      })
      return release
    } catch (error) {
      notify.failed(error)
      return undefined
    } finally {
      publishing.value = false
    }
  }

  return { publishing, publish, toChannel }
}
