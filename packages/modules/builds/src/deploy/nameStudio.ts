import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { isLocalStudio } from '../localStudio'
import type { OrProblem } from '../types/index'

// One build goes to every environment, each naming its own studio here as it's deployed: only `app.json` differs.
export async function nameStudio(folder: string, studio: string | undefined): Promise<OrProblem<{ appJson: Record<string, unknown> }>> {
  if (!studio?.trim()) return { problem: 'An install needs its own studio, not none: its address, as readers reach it.' }
  if (isLocalStudio(studio)) return { problem: `An install needs its own studio, not this machine's (${studio}): readers couldn't reach it.` }
  const file = join(folder, 'app.json')
  const text = await readFile(file, 'utf8').catch(() => undefined)
  if (text === undefined) return { problem: `${folder} has no app.json: build the app first.` }
  const appJson = { ...JSON.parse(text), studio: studio.trim().replace(/\/+$/, '') }
  await writeFile(file, `${JSON.stringify(appJson, null, 2)}\n`)
  return { appJson }
}
