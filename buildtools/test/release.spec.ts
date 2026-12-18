import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { parse } from 'yaml'
import { workspaceFolders } from '../script.ts'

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
const readJson = (path: string) => JSON.parse(readFileSync(path, 'utf8'))
const packages = workspaceFolders().map((folder) => ({ folder, ...readJson(join(folder, 'package.json')) }))

describe('the release workflow', () => {
  it('versions and publishes only once a person sets PUBLISH_PACKAGES to true, previewing main on pkg.pr.new until then', () => {
    expect(releaseJob.if).toBe("vars.PUBLISH_PACKAGES == 'true'")
    expect(release.jobs['packages-preview']!.if).toBe("vars.PUBLISH_PACKAGES != 'true'")
  })

  it('stops, saying why, when it’s turned on with no NPM_TOKEN to publish with', () => {
    const [first] = releaseJob.steps!
    expect(releaseJob.env).toEqual({ NPM_TOKEN: '${{ secrets.NPM_TOKEN }}' })
    expect(first).toMatchObject({ if: "env.NPM_TOKEN == ''", run: expect.stringContaining('exit 1') })
  })

  it('publishes the dist CI built and tested, building nothing of its own', () => {
    const steps = releaseJob.steps!
    const download = steps.findIndex((step) => step.uses?.startsWith('actions/download-artifact'))
    const changesets = steps.findIndex((step) => step.uses?.startsWith('changesets/action'))
    expect(releaseJob.needs).toBe('verify')
    expect(release.jobs.verify!.uses).toBe('./.github/workflows/ci.yml')
    expect(steps[download]!.with).toEqual({ name: 'dist', path: '.' })
    expect(download).toBeLessThan(changesets)
    expect(steps.map((step) => step.run ?? '').join('\n')).not.toMatch(/build/)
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
    const published = packages.filter((pkg) => !pkg.private)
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
  let repo = ''
  afterEach(() => rmSync(repo, { recursive: true, force: true }))

  /** A repo of two packages, `@example/kit` and `@example/plugin` peering on it, with Curlytail's Changesets settings. */
  function exampleRepo() {
    repo = mkdtempSync(join(tmpdir(), 'curlytail-version-'))
    const write = (path: string, json: unknown) => {
      mkdirSync(join(repo, path, '..'), { recursive: true })
      writeFileSync(join(repo, path), JSON.stringify(json, null, 2))
    }
    write('package.json', { name: 'example', private: true, workspaces: ['packages/*'] })
    write('packages/kit/package.json', { name: '@example/kit', version: '0.0.0' })
    write('packages/plugin/package.json', { name: '@example/plugin', version: '0.0.0', peerDependencies: { '@example/kit': '*' } })
    cpSync('.changeset/config.json', join(repo, '.changeset/config.json'))
    writeFileSync(join(repo, '.changeset/kit-blocks.md'), "---\n'@example/kit': minor\n---\n\nBlocks named.\n")
    return (path: string) => readJson(join(repo, path))
  }

  it('bumps a changed package and writes its changelog, leaving one that only peers on it in range as it is', () => {
    const read = exampleRepo()
    execFileSync('node', [changeset, 'version'], { cwd: repo, stdio: 'ignore' })
    expect(read('packages/kit/package.json').version).toBe('0.1.0')
    expect(read('packages/plugin/package.json').version).toBe('0.0.0')
    expect(readFileSync(join(repo, 'packages/kit/CHANGELOG.md'), 'utf8')).toContain('Blocks named.')
    expect(existsSync(join(repo, '.changeset/kit-blocks.md'))).toBe(false)
  })
})
