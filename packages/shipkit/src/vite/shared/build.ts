import { existsSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'

const htmlFilesIn = (folder: string): string[] =>
  existsSync(folder)
    ? readdirSync(folder)
        .filter((file) => file.endsWith('.html'))
        .map((file) => resolve(folder, file))
    : []

/** `vite build`'s settings for the app in `folder`: its one HTML page as the input, built to its `dist`. */
export function buildFor(folder = process.cwd()) {
  const pages = htmlFilesIn(folder)
  return {
    outDir: resolve(folder, 'dist'),
    rollupOptions: {
      cwd: folder,
      input: pages.length === 1 ? pages[0] : undefined,
      output: { chunkFileNames: 'chunks/[name]-[hash].js' },
    },
  }
}
