import { execFileSync } from 'node:child_process'

function exactTag(root: string): string | undefined {
  try {
    const tag = execFileSync('git', ['describe', '--tags', '--exact-match'], { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] })
    return tag.toString().trim().replace(/^v/, '') || undefined
  } catch {
    return undefined
  }
}

// What people call a build: the pipeline's own name for it (`APP_LABEL`), else the plugin's `label`, else its commit's tag.
export const buildLabel = (root: string, label?: string): string | undefined => process.env.APP_LABEL?.trim() || label || exactTag(root)
