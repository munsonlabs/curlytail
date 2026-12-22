import { readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { highlight } from './highlight.ts'
import type { CodeBlock } from './renderPage.ts'

// The files of `src/sample/` the home page shows as code, each by its name and the name it's shown under.
const SHOWN: Record<string, string> = {
  'kit.ts': 'src/kit.ts',
  'RecipePage.vue': 'src/RecipePage.vue',
  'recipe-card.json': 'widgets/recipe-card.json',
}

/** The files of the sample the home page shows as code. */
export function sampleFiles(root: string): string[] {
  return Object.keys(SHOWN).map((name) => join(root, 'src/sample', name))
}

/** Each sample file's code, highlighted as a page's is, by its name (`kit.ts`), with the name it's shown under. */
export async function highlightedSamples(files: string[]): Promise<Record<string, CodeBlock>> {
  const samples = await Promise.all(
    files.map(async (file) => {
      const name = file.split('/').at(-1)!
      const code = readFileSync(file, 'utf8').trimEnd()
      const language = extname(file).slice(1)
      return [name, { code, html: await highlight(code, language), language, filename: SHOWN[name] }] as const
    }),
  )
  return Object.fromEntries(samples)
}
