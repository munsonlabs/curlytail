import type { Picture } from '../../types/index'

// A picture attached to a prompt: what goes to the model, and its `data:` address to show it by.
export interface AttachedPicture extends Picture {
  url: string
}

// The kinds of picture a model takes.
export const PICTURE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']

// An image file read as a picture to attach, or nothing for a kind a model can't take.
export function readPicture(file: File): Promise<AttachedPicture | undefined> {
  if (!PICTURE_TYPES.includes(file.type)) return Promise.resolve(undefined)
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const url = reader.result as string
      resolve({ url, mediaType: file.type, data: url.slice(url.indexOf(',') + 1) })
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}
