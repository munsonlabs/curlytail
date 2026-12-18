import { execFileSync } from 'node:child_process'
import { cp, mkdir, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { checkInstall, nameStudio } from '@curlytail/builds/deploy'
import { type Environment, studioVariable } from './environments.ts'

// Where the Herald's install is in the front page's build: the one file that differs between environments is in it.
export const INSTALL = 'front/curlytail'

export interface PipelineOptions {
  built: string
  out: string
  version: string
  environments: Environment[]
  headers?: Record<string, string>
  build?: () => void
  say?: (line: string) => void
}

export function buildFront(folder: string, label: string) {
  execFileSync('npm', ['run', 'build', '--workspace', 'harbour-front'], {
    cwd: folder,
    env: { ...process.env, APP_LABEL: label },
    stdio: ['ignore', 'ignore', 'inherit'],
  })
}

export async function pack({ built, out, version }: Pick<PipelineOptions, 'built' | 'out' | 'version'>) {
  const dist = join(out, 'dist')
  await rm(dist, { recursive: true, force: true })
  await cp(built, dist, { recursive: true })
  await writeFile(join(dist, 'version.txt'), `${version}\n`)
}

// Each environment's studio asked whether every library running the app still draws what's live and in preview with
// this build; anything it can't draw, or a studio that can't say, is a problem, and the deploy doesn't happen.
export async function check({ out, environments, headers = {}, say = () => {} }: PipelineOptions): Promise<string[]> {
  const problems: string[] = []
  for (const { name, studio } of environments) {
    if (!studio) {
      say(`   ${name}: not checked, with no ${studioVariable(name)} to ask`)
      continue
    }
    const found = await checkInstall({ studio, folder: join(out, 'dist', INSTALL), headers })
    if ('problem' in found) {
      problems.push(`${name}: ${found.problem}`)
      continue
    }
    problems.push(...found.problems.map((each) => `${name}: ${each.problem}`))
    say(`   ${name}: ${found.checked.length} live and preview releases checked against it`)
    if (found.unread.length) say(`   ${name}: couldn't read the app of ${found.unread.join(', ')}, so couldn't check them`)
  }
  return problems
}

// The same dist/ for each environment, at deploy/<environment>/<version>/, its app.json naming that environment's
// studio: a stand-in address when it has none, as this deploys nowhere.
export async function deploy({ out, version, environments, say = () => {} }: PipelineOptions): Promise<string[]> {
  const problems: string[] = []
  for (const { name, studio: given } of environments) {
    const studio = given ?? `https://${name}.studio.example.com`
    const into = join(out, 'deploy', name, version)
    await rm(into, { recursive: true, force: true })
    await mkdir(into, { recursive: true })
    await cp(join(out, 'dist'), into, { recursive: true })
    const named = await nameStudio(join(into, INSTALL), studio)
    if ('problem' in named) problems.push(`${name}: ${named.problem}`)
    else say(`   ${name}: deploy/${name}/${version}/, its studio ${studio}${given ? '' : ` (a stand-in: set ${studioVariable(name)})`}`)
  }
  return problems
}

export async function pipeline(options: PipelineOptions): Promise<string[]> {
  const say = options.say ?? (() => {})
  say(`1. Build: the front page, the Herald's app installed beside it, labelled ${options.version}`)
  options.build?.()
  say('2. Pack: its dist/, and the version it goes out as')
  await pack(options)
  say("3. Check: each environment's studio, asked whether its libraries still draw with this build")
  const problems = await check(options)
  if (problems.length) return problems
  say('4. Deploy: dist/ for each environment, each naming its own studio')
  return deploy(options)
}
