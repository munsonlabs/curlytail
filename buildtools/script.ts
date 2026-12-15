// What the repo's scripts share. Not a script itself.
import { execFileSync } from 'node:child_process'
import { type Dirent, existsSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { styleText } from 'node:util'

type Style = Parameters<typeof styleText>[0]

/** Plain when the stream is piped, or `NO_COLOR` is set. */
export const paint = (style: Style, text: string, stream: NodeJS.WriteStream = process.stdout): string => styleText(style, text, { stream })

export const tick = (stream: NodeJS.WriteStream = process.stdout): string => paint('green', '✓', stream)

export const cross = (stream: NodeJS.WriteStream = process.stdout): string => paint('red', '✗', stream)

export function step(message: string): void {
  console.log(`\n${paint('dim', '→')} ${paint('bold', message)}`)
}

export function done(message: string): void {
  console.log(`\n${tick()} ${message}`)
}

/** Ends the script, its message's first line in red. */
export function stop(message: string): never {
  const [sentence, ...rest] = message.split('\n')
  console.error(`\n${paint('red', `✗ ${sentence}`, process.stderr)}${rest.map((line) => `\n${line}`).join('')}`)
  process.exit(1)
}

/** An environment variable that must be set, or the script stops with `hint`. */
export function required(name: string, hint: string): string {
  const value = process.env[name]?.trim()
  if (!value) stop(`${name} isn't set: ${hint}`)
  return value
}

/** Ends the script listing the problems, if there are any. */
export function report(problems: string[], { failed, passed }: { failed: string; passed: string }): void {
  if (problems.length === 0) return console.log(`${tick()} ${passed}`)
  console.error(`${paint('red', `✗ ${failed}:`, process.stderr)}\n${problems.map((problem) => `  ${problem}`).join('\n')}`)
  process.exit(1)
}

/** `packages/core`, `apps/studio`… from the repo's root. */
export function workspaceFolders(): string[] {
  const listed = execFileSync('npm', ['query', '.workspace'], { encoding: 'utf8' })
  return JSON.parse(listed).map((workspace: { location: string }) => workspace.location)
}

/** Every file under `folder`, relative to it and sorted, skipping folders named in `leaveOut`. */
export function filesUnder(folder: string, { leaveOut = [] }: { leaveOut?: string[] } = {}): string[] {
  if (!existsSync(folder)) return []
  const isLeftOut = (entry: Dirent) =>
    relative(folder, entry.parentPath)
      .split('/')
      .some((part) => leaveOut.includes(part))
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !isLeftOut(entry))
    .map((entry) => relative(folder, join(entry.parentPath, entry.name)))
    .sort()
}
