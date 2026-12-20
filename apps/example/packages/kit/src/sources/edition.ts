import { defineSource } from '@curlytail/core'
import type { EditionDownload, Edition, Story } from 'example-bridge'
import { computed } from 'vue'
import { bridgeOf } from './context'
import { EDITION_ITEM } from './items'

const NOT_DOWNLOADED: EditionDownload = { progress: 0, state: 'idle' }
const isFreeCost = (cost: string | undefined) => !cost || cost === 'Free'
const idOf = (item: unknown) => (item as { id?: unknown } | undefined)?.id

// An edition for a card: the one a story names, else the newest; and every edition, for a storefront.
export const editionSource = defineSource<Story>({
  id: 'edition',
  label: 'Edition',
  fields: {
    hasEdition: { type: 'boolean', description: 'The app has the edition: the one named, else any' },
    isLatest: { type: 'boolean', description: 'The newest, the story naming none' },
    title: { type: 'string', description: 'Its title' },
    summary: { type: 'string', description: 'What’s in it' },
    date: { type: 'string', description: 'When it was published' },
    cost: { type: 'string', description: 'Free, or what it costs' },
    isFree: { type: 'boolean', description: 'Free to read' },
    cover: { type: 'string', description: 'Its cover' },
    progress: { type: 'number', description: 'How much is downloaded, 0 to 1' },
    isDownloading: { type: 'boolean', description: 'Downloading now' },
    isDownloaded: { type: 'boolean', description: 'On the device, to read offline' },
    canDownload: { type: 'boolean', description: 'Neither downloaded nor downloading' },
    isRemoving: { type: 'boolean', description: 'Its download being removed' },
    open: { type: 'action', description: 'Open it in the app' },
    toggleDownload: { type: 'action', description: 'Download it, or stop its download' },
    remove: { type: 'action', description: 'Remove its download from the device' },
    hasEditions: { type: 'boolean', description: 'The app has an edition' },
    editions: { type: 'list', description: 'Every edition, newest first', item: EDITION_ITEM },
    others: { type: 'list', description: 'Every edition but the one shown', item: EDITION_ITEM },
    openOne: { type: 'action', description: 'Open the edition passed (its item)' },
    toggleOneDownload: { type: 'action', description: 'Download the edition passed, or stop its download' },
    removeOne: { type: 'action', description: 'Remove the download of the edition passed' },
  },
  setup: ({ data, context }) => {
    const bridge = bridgeOf(context)
    const all = computed(() => bridge?.editions ?? [])
    const edition = computed(() => (data.value.edition ? all.value.find(({ id }) => id === data.value.edition) : all.value[0]))
    const downloadOf = (id: string | undefined) => (id && bridge?.downloads[id]) || NOT_DOWNLOADED
    const asItem = ({ id, title, date, summary, cost, cover }: Edition) => {
      const { progress, state } = downloadOf(id)
      const isDownloading = state === 'downloading'
      const isDownloaded = state === 'idle' && progress >= 1
      return {
        id,
        title,
        date,
        summary,
        cost,
        isFree: isFreeCost(cost),
        cover,
        progress,
        isDownloading,
        isDownloaded,
        canDownload: !isDownloaded && !isDownloading,
      }
    }
    const shown = computed(() => edition.value && asItem(edition.value))
    const open = (id: unknown) => {
      if (typeof id !== 'string') return
      bridge?.openEdition(id)
      bridge?.track('edition-opened', { edition: id })
    }
    const toggleDownload = (id: unknown) => {
      if (typeof id !== 'string') return
      if (downloadOf(id).state === 'downloading') bridge?.cancelDownload(id)
      else bridge?.downloadEdition(id)
    }
    const remove = (id: unknown) => typeof id === 'string' && bridge?.removeEdition(id)
    return {
      hasEdition: computed(() => !!edition.value),
      isLatest: computed(() => !data.value.edition),
      title: computed(() => edition.value?.title),
      summary: computed(() => edition.value?.summary),
      date: computed(() => edition.value?.date),
      cost: computed(() => edition.value?.cost),
      isFree: computed(() => isFreeCost(edition.value?.cost)),
      cover: computed(() => edition.value?.cover),
      progress: computed(() => shown.value?.progress ?? 0),
      isDownloading: computed(() => !!shown.value?.isDownloading),
      isDownloaded: computed(() => !!shown.value?.isDownloaded),
      canDownload: computed(() => !!shown.value?.canDownload),
      isRemoving: computed(() => downloadOf(edition.value?.id).state === 'removing'),
      open: () => open(edition.value?.id),
      toggleDownload: () => toggleDownload(edition.value?.id),
      remove: () => remove(edition.value?.id),
      hasEditions: computed(() => all.value.length > 0),
      editions: computed(() => all.value.map(asItem)),
      others: computed(() => all.value.filter(({ id }) => id !== edition.value?.id).map(asItem)),
      openOne: (item?: unknown) => open(idOf(item)),
      toggleOneDownload: (item?: unknown) => toggleDownload(idOf(item)),
      removeOne: (item?: unknown) => remove(idOf(item)),
    }
  },
})
