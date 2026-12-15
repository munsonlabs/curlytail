// What the repo's scripts share. Not a script itself.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { styleText } from 'node:util'

type Style = Parameters<typeof styleText>[0]

/** Plain when the stream is piped, or `NO_COLOR` is set. */
export const paint = (style: Style, text: string, stream: NodeJS.WriteStream = process.stdout): string => styleText(style, text, { stream })

export const tick = (): string => paint('green', '✓')

export const cross = (): string => paint('red', '✗')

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

// What a package's `exports` maps an entry to: a file, or conditions, each one in turn.
export type Exported = string | { [condition: string]: Exported }

export interface Manifest {
  name: string
  version: string
  private?: boolean
  files?: string[]
  exports?: Record<string, Exported>
  bin?: Record<string, string>
  dependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
  peerDependenciesMeta?: Record<string, { optional?: boolean }>
  publishConfig?: { access?: string }
  repository?: { type: string; url: string; directory?: string }
  // What a module asks of others, and offers them, by service name.
  curlytail?: { uses?: string[]; provides?: string[] }
}

export const manifestOf = (folder: string): Manifest => JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'))

/** Each workspace that's published: one that isn't `private`. */
export const publicPackages = (): string[] => workspaceFolders().filter((folder) => !manifestOf(folder).private)

/** Every file under `folder`, relative to it and sorted. */
export function filesUnder(folder: string): string[] {
  if (!existsSync(folder)) return []
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(folder, join(entry.parentPath, entry.name)))
    .sort()
}
