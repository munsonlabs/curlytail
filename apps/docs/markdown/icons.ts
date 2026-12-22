import { globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Site } from '../src/types/site.ts'

interface IconifyIcon {
  body: string
  width?: number
  height?: number
}

const LUCIDE_NAME = /i-lucide-([a-z0-9]+(?:-[a-z0-9]+)*)(?![a-z0-9-])/g

/** Every Lucide icon the site draws: its pages', tabs' and groups' icons, and each named in its components or its pages. */
export function iconsNamed(root: string, site: Site): string[] {
  const named = [...site.pages, ...site.tabs, ...site.groups].flatMap(({ icon }) => (icon ? [icon] : []))
  const written = ['src/**/*.vue', 'src/**/*.ts', 'content/**/*.md']
    .flatMap((pattern) => globSync(pattern, { cwd: root }))
    .flatMap((file) => [...readFileSync(join(root, file), 'utf8').matchAll(LUCIDE_NAME)].map(([found]) => found))
  return [...new Set([...named, ...written])].map((icon) => icon.replace(/^i-lucide-/, '')).sort()
}

/** Each icon as SVG, by its name, from `@iconify-icons/lucide`, for pegboard's `addLucideIcons`. */
export async function lucideSvgs(names: string[]): Promise<Record<string, string>> {
  const svgs = await Promise.all(
    names.map(async (name) => {
      const { default: icon }: { default: IconifyIcon } = await import(`@iconify-icons/lucide/${name}`)
      const viewBox = `0 0 ${icon.width ?? 24} ${icon.height ?? 24}`
      return [name, `<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="${viewBox}">${icon.body}</svg>`]
    }),
  )
  return Object.fromEntries(svgs)
}
