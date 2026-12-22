import { readdirSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { highlight } from './highlight.ts'
import type { CodeBlock } from './renderPage.ts'

/** The files of the sample the home page shows, each as `ProseCode` takes it: `src/sample/`, its README left out. */
export function sampleFiles(root: string): string[] {
  const folder = join(root, 'src/sample')
  return readdirSync(folder)
    .filter((name) => name !== 'README.md')
    .map((name) => join(folder, name))
}

/** Each sample file's code, highlighted as a page's is, by its name (`kit.ts`). */
export async function highlightedSamples(files: string[]): Promise<Record<string, CodeBlock>> {
  const samples = await Promise.all(
    files.map(async (file) => {
      const code = readFileSync(file, 'utf8').trimEnd()
      const language = extname(file).slice(1)
      return [file.split('/').at(-1)!, { code, html: await highlight(code, language), language }] as const
    }),
  )
  return Object.fromEntries(samples)
}
