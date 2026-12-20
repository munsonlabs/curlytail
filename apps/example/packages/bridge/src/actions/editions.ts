import type { Bridge } from '../types'
import type { Send } from './send'

export function editionActions(bridge: Bridge, send: Send) {
  return {
    openEdition(id: string) {
      const edition = bridge.editions.find((each) => each.id === id)
      if (edition) send({ type: 'edition-open', edition: id, partition: edition.partition, skipContents: edition.skipContents === true })
    },
    // Its progress comes back as `download` updates, in `downloads`.
    downloadEdition: (id: string) => void send({ type: 'edition-download', edition: id }),
    cancelDownload: (id: string) => void send({ type: 'edition-cancel', edition: id }),
    removeEdition: (id: string) => void send({ type: 'edition-remove', edition: id }),
  }
}
