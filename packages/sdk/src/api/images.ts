export const IMAGE_FORMATS: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  avif: 'image/avif',
  svg: 'image/svg+xml',
}

// Logos and artwork, not a photo library.
export const MOST_IMAGE_BYTES = 5 * 1024 * 1024

export const imageName = (name: string | undefined) =>
  (name ?? '')
    .replace(/\.[a-z0-9]+$/i, '')
    .trim()
    .slice(0, 80) || 'Image'
