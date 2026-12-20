import { checkInstall } from '@curlytail/studio/deploy'

export interface SwitchOptions {
  install: string
  studio: string
  block?: boolean
  forcedBecause?: string
  headers?: Record<string, string>
}

export interface Switch {
  switching: boolean
  said: string[]
}

// What was checked and what's wrong, each a line.
function inWords(found: Awaited<ReturnType<typeof checkInstall>>, install: string): { said: string[]; wrong: string[] } {
  if (found.problem !== undefined) return { said: [], wrong: [found.problem] }
  const said = [`${found.checked.length} live and preview releases checked against ${install}`]
  if (found.unread.length) said.push(`Couldn't read the app of ${found.unread.join(', ')}, so couldn't check them`)
  return { said, wrong: found.problems.flatMap((each) => each.problem ?? []) }
}

// What's found only warns unless `block`: whoever deploys decides, and a rollback in a hurry is never held up. A
// forced reason lets a block through, said beside what it lets through.
export async function checkBeforeSwitching({ install, studio, block = false, forcedBecause, headers = {} }: SwitchOptions): Promise<Switch> {
  const { said, wrong } = inWords(await checkInstall({ studio, from: install, headers }), install)
  if (!wrong.length) return { switching: true, said }
  const reason = forcedBecause?.trim()
  if (block && !reason) return { switching: false, said: [...said, 'Not switching:', ...wrong.map((line) => `  ${line}`)] }
  return { switching: true, said: [...said, `Switching anyway${reason ? ` (forced: ${reason})` : ''}:`, ...wrong.map((line) => `  ${line}`)] }
}
