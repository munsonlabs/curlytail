// Where Curlytail's own API, studio and example app answer, none of it secret. A branch's preview is its own of each,
// `{branch}` its name as Pages names a branch's alias.

export const LIVE = {
  api: 'https://curlytail-api.munaibh.workers.dev',
  studio: 'https://curlytail.pages.dev',
  app: 'https://curlytail-app.pages.dev/curlytail',
}

export const PREVIEW = {
  api: 'https://curlytail-api-{branch}.munaibh.workers.dev',
  studio: 'https://{branch}.curlytail.pages.dev',
  app: 'https://{branch}.curlytail-app.pages.dev/curlytail',
}

export interface DeployAddresses {
  api: string
  studio: string
  app: string
  folder: string
}

/** A branch as Pages names its previews' alias: lower case, a dash for any run of other characters, 28 at most. */
export const branchSlug = (branch: string): string =>
  branch
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 28)
    .replace(/^-+|-+$/g, '')

/** Main's addresses, or a branch's with `{branch}` filled in, and the folder its API keeps its data in. */
export function deployAddresses({ branch }: { branch?: string } = {}): DeployAddresses {
  if (!branch || branch === 'main') return { ...LIVE, folder: '' }
  const folder = branchSlug(branch)
  const filled = (address: string) => address.replaceAll('{branch}', folder)
  return { api: filled(PREVIEW.api), studio: filled(PREVIEW.studio), app: filled(PREVIEW.app), folder }
}
