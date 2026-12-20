import { checkInstall } from '@curlytail/studio/deploy'
import { checkInWords } from './checkInWords.ts'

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

// What's found only warns unless `block`: whoever deploys decides, and a rollback in a hurry is never held up. A
// forced reason lets a block through, said beside what it lets through.
export async function checkBeforeSwitching({ install, studio, block = false, forcedBecause, headers = {} }: SwitchOptions): Promise<Switch> {
  const { said, wrong } = checkInWords(await checkInstall({ studio, from: install, headers }), install)
  if (!wrong.length) return { switching: true, said }
  const reason = forcedBecause?.trim()
  if (block && !reason) return { switching: false, said: [...said, 'Not switching:', ...wrong.map((line) => `  ${line}`)] }
  return { switching: true, said: [...said, `Switching anyway${reason ? ` (forced: ${reason})` : ''}:`, ...wrong.map((line) => `  ${line}`)] }
}
