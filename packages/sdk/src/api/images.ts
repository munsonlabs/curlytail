export const IMAGE_FORMATS: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  avif: 'image/avif',
  svg: 'image/svg+xml',
}

export const imageName = (name: string | undefined) =>
  (name ?? '')
    .replace(/\.[a-z0-9]+$/i, '')
    .trim()
    .slice(0, 80) || 'Image'
