import { reactive } from 'vue'
import { type Image, ownerOf } from '@curlytail/sdk/api'
import { type Client, fileAsBase64 } from '@curlytail/sdk/client'
import { type LibraryImages, madeOnce } from '@curlytail/editor/host'

type ImagesClient = Pick<Client, 'images' | 'addImage' | 'removeImage'>

// Each with its whole address, as a widget keeps it and an app on another site loads it.
function imagesOf(client: ImagesClient, library: string, origin: () => string) {
  const state = reactive({ list: [] as Image[], read: false })
  const taken = (images: Image[]) => (state.list = images.map((image) => ({ ...image, url: `${origin()}${image.url}` })))
  return {
    images: () => state.list,
    async read() {
      if (state.read) return
      taken(await client.images(library))
      state.read = true
    },
    async add(files: File[]) {
      for (const file of files) taken(await client.addImage(library, { name: file.name, data: await fileAsBase64(file) }))
    },
    remove: async (file: string) => void taken(await client.removeImage(library, file)),
  }
}

export function libraryImages(client: ImagesClient, { origin }: { origin: () => string }): LibraryImages {
  const once = madeOnce()
  return {
    of(library) {
      const owner = ownerOf(library)
      return once(owner, () => imagesOf(client, owner, origin))
    },
  }
}
