import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { parse } from 'yaml'
import { manifestOf, publicPackages, workspaceFolders } from '../script.ts'

interface Step {
  if?: string
  uses?: string
  run?: string
  with?: Record<string, string>
  env?: Record<string, string>
}
interface Job {
  if?: string
  needs?: string
  uses?: string
  permissions?: Record<string, string>
  env?: Record<string, string>
  steps?: Step[]
}

const release = parse(readFileSync('.github/workflows/release.yml', 'utf8')) as {
  permissions: Record<string, string>
  concurrency: { group: string; 'cancel-in-progress': boolean }
  jobs: Record<string, Job>
}
const releaseJob = release.jobs.release!
const packages = workspaceFolders().map((folder) => ({ folder, ...manifestOf(folder) }))
const published = publicPackages().map((folder) => ({ folder, ...manifestOf(folder) }))

describe('the release workflow', () => {
  it('versions and publishes only once a person sets PUBLISH_PACKAGES to true, previewing main on pkg.pr.new until then', () => {
    expect(releaseJob.if).toBe("github.ref == 'refs/heads/main' && vars.PUBLISH_PACKAGES == 'true'")
    expect(release.jobs['packages-preview']!.if).toBe("vars.PUBLISH_PACKAGES != 'true'")
  })

  it('publishes and deploys only from main, even when run by hand from another branch', () => {
    for (const name of ['release', 'studio', 'sites']) expect(release.jobs[name]!.if, name).toMatch(/^github\.ref == 'refs\/heads\/main' && /)
  })

  it('stops, saying why, when it’s turned on with no NPM_TOKEN to publish with', () => {
    const [first] = releaseJob.steps!
    expect(first).toMatchObject({ env: { NPM_TOKEN: '${{ secrets.NPM_TOKEN }}' }, run: expect.stringContaining('exit 1') })
  })

  it('gives the token only to the step that checks for it and to Changesets, which signs in to npm with it', () => {
    const steps = releaseJob.steps!
    const changesets = steps.find((step) => step.uses?.startsWith('changesets/action'))!
    expect(releaseJob.env).toBeUndefined()
    expect(steps.filter((step) => JSON.stringify(step).includes('secrets.NPM_TOKEN'))).toEqual([steps[0], changesets])
    expect(changesets.env).toMatchObject({ NODE_AUTH_TOKEN: '${{ secrets.NPM_TOKEN }}' })
    expect(steps.find((step) => step.uses === './.github/actions/setup')!.with).toMatchObject({ 'registry-url': 'https://registry.npmjs.org' })
  })

  it('publishes the dist CI built and tested once each package ships it, building nothing of its own', () => {
    const steps = releaseJob.steps!
    const download = steps.findIndex((step) => step.uses?.startsWith('actions/download-artifact'))
    const shipsItsBuild = steps.findIndex((step) => step.run === 'node buildtools/checks/packages.ts')
    const changesets = steps.findIndex((step) => step.uses?.startsWith('changesets/action'))
    expect(releaseJob.needs).toBe('verify')
    expect(release.jobs.verify!.uses).toBe('./.github/workflows/ci.yml')
    expect(steps[download]!.with).toEqual({ name: 'dist', path: 'packages' })
    expect(download).toBeLessThan(shipsItsBuild)
    expect(shipsItsBuild).toBeLessThan(changesets)
    expect(steps.map((step) => step.run ?? '').join('\n')).not.toMatch(/\bbuild\b/)
    expect(steps[changesets]!.with).toMatchObject({ 'publish-script': 'vp exec changeset publish', 'version-script': 'npm run version-packages' })
    expect(readFileSync('.npmrc', 'utf8')).toMatch(/^ignore-scripts=true$/m)
  })

  it('never runs two at once on main: a run waits for the one before it to finish', () => {
    expect(release.concurrency).toEqual({ group: 'release', 'cancel-in-progress': false })
  })

  it('lets only the release job write, with provenance on what it publishes', () => {
    expect(release.permissions).toEqual({ contents: 'read' })
    expect(releaseJob.permissions).toEqual({ contents: 'write', 'pull-requests': 'write', 'id-token': 'write' })
    expect(releaseJob.steps!.at(-1)!.env).toMatchObject({ NPM_CONFIG_PROVENANCE: 'true' })
  })
})

describe('what is published', () => {
  it('is every public package, each public on npm and naming the folder it’s built from', () => {
    expect(published.map((pkg) => pkg.name)).toEqual(expect.arrayContaining(['@curlytail/core', '@curlytail/sdk', '@curlytail/pegboard']))
    for (const pkg of published) {
      expect(pkg.publishConfig, pkg.name).toEqual({ access: 'public' })
      expect(pkg.repository, pkg.name).toEqual({ type: 'git', url: 'git+https://github.com/munsonlabs/curlytail.git', directory: pkg.folder })
    }
  })

  it('is versioned by changesets that each name a package of the repo and a bump', () => {
    const names = new Set(packages.map((pkg) => pkg.name))
    const changesets = readdirSync('.changeset').filter((file) => file.endsWith('.md') && file !== 'README.md')
    for (const file of changesets) {
      const [, front] = /^---\n([\s\S]*?)\n---/.exec(readFileSync(join('.changeset', file), 'utf8')) ?? []
      const bumps = Object.entries((parse(front ?? '') ?? {}) as Record<string, string>)
      expect(bumps.length, file).toBeGreaterThan(0)
      for (const [name, bump] of bumps) {
        expect(names.has(name), `${file} names ${name}`).toBe(true)
        expect(['patch', 'minor', 'major'], `${file}: ${bump}`).toContain(bump)
      }
    }
  })
})

describe('the version step', () => {
  const changeset = join(process.cwd(), 'node_modules/@changesets/cli/bin.js')
  const [version] = published.map((pkg) => pkg.version)
  const [major, minor] = version!.split('.').map(Number)
  const nextMinor = `${major}.${minor! + 1}.0`
  let repo = ''
  afterEach(() => rmSync(repo, { recursive: true, force: true }))

  /** Versions a copy of the repo's manifests and Changesets settings with one changeset, `bump` for `name`. */
  function versionACopy(name: string, bump: string) {
    repo = mkdtempSync(join(tmpdir(), 'curlytail-version-'))
    for (const folder of ['.', ...packages.map((pkg) => pkg.folder)]) {
      mkdirSync(join(repo, folder), { recursive: true })
      cpSync(join(folder, 'package.json'), join(repo, folder, 'package.json'))
    }
    mkdirSync(join(repo, '.changeset'))
    cpSync('.changeset/config.json', join(repo, '.changeset/config.json'))
    writeFileSync(join(repo, '.changeset/a-change.md'), `---\n'${name}': ${bump}\n---\n\nA change.\n`)
    execFileSync('node', [changeset, 'version'], { cwd: repo, stdio: 'ignore' })
    return (folder: string) => manifestOf(join(repo, folder))
  }

  it('releases every public package together, a minor of one moving them all to the next minor', () => {
    expect(new Set(published.map((pkg) => pkg.version)).size).toBe(1)
    const read = versionACopy('@curlytail/pegboard', 'minor')
    for (const pkg of published) expect(read(pkg.folder).version, pkg.name).toBe(nextMinor)
    expect(readFileSync(join(repo, 'packages/pegboard/CHANGELOG.md'), 'utf8')).toContain('A change.')
    expect(read('packages/editor').version).toBe('0.0.0')
  })

  it('moves a dependency between them to the new version, and keeps the studio’s peers in range instead of releasing a major', () => {
    const studio = packages.find((pkg) => pkg.name === '@curlytail/studio')
    const read = versionACopy('@curlytail/core', 'minor')
    expect(read('packages/sdk').dependencies!['@curlytail/core']).toBe(`^${nextMinor}`)
    expect(read('packages/studio')).toMatchObject({ version: nextMinor, peerDependencies: studio!.peerDependencies })
  })
})
