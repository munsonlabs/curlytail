import { execSync } from 'node:child_process'

const git = (command: string): string => execSync(command, { encoding: 'utf-8' }).trim()

// A feature branch's name, else the tag it's at or after, `-dev` past it.
function getVersionFromGit(): string {
  try {
    const branch = git('git rev-parse --abbrev-ref HEAD')
    if (branch.startsWith('feature/')) return branch.replace('feature/', 'feature_')
    const described = git(
      'git describe --tags --dirty --exact 2>/dev/null || echo $(git describe --tags --dirty --abbrev=0 2>/dev/null || echo 0.0.0)-dev',
    )
    return described.replace(/^v/, '')
  } catch {
    return '0.0.0'
  }
}

function getVersion(): string {
  try {
    return git('git rev-parse --is-inside-work-tree 2>/dev/null') === 'true' ? getVersionFromGit() : '0.0.0'
  } catch {
    return '0.0.0'
  }
}

/** The version, as a page's `VITE_GIT_VERSION` holds it. */
export const getFormattedVersion = (): string => getVersion().replace(/-/g, '_')
