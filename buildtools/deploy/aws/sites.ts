// The static sites on S3, each in its own bucket (its `project`), served however the bucket is: `main` at the top
// level, any other branch under `previews/<branch>/`.
import { join } from 'node:path'
import { done, required, step, stop } from '../../script.ts'
import { buildSite, chosenSites } from '../sites.ts'
import { type S3, bucketAnswers, deleteUnder, s3Client, uploadFolder } from './s3.ts'

function readLogin(): S3 {
  return s3Client({
    accessKeyId: required('AWS_ACCESS_KEY_ID', 'keys that may write the sites’ buckets (IAM → Users → Security credentials)'),
    secretAccessKey: required('AWS_SECRET_ACCESS_KEY', 'the secret half of those keys'),
    sessionToken: process.env.AWS_SESSION_TOKEN?.trim() || undefined,
    region: required('AWS_REGION', 'the region the sites’ buckets are in (eu-west-2)'),
  })
}

/** A preview's pages find their files only when the site is built with relative paths. */
export function prefixFor(branch: string): string {
  if (branch === 'main') return ''
  const slug = branch
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return `previews/${slug}/`
}

/** A file the new build no longer has stays until it's deleted. */
export async function deploySites({ site, branch }: { site?: string; branch: string }): Promise<void> {
  const sites = chosenSites(site)
  const s3 = readLogin()
  try {
    const deployed: string[] = []
    for (const each of sites) {
      step(`${each.name}: bucket "${each.project}"`)
      if (!(await bucketAnswers(s3, each.project)))
        stop(`No bucket "${each.project}" these keys reach: make it in ${s3.region}, served as a website or through CloudFront.`)

      step(`${each.name}: building`)
      // This provider deploys no API, so a site built with its address is told it: where it's deployed elsewhere.
      buildSite(each, process.env.STUDIO_API?.trim())

      const prefix = prefixFor(branch)
      step(`${each.name}: uploading as ${branch === 'main' ? 'the live site' : `${branch}'s preview`}`)
      const count = await uploadFolder(s3, each.project, prefix, join(each.folder, each.output))
      deployed.push(`${each.name}: ${count} files to s3://${each.project}/${prefix}`)
    }
    done(`Deployed:\n  ${deployed.join('\n  ')}`)
  } catch (error) {
    stop((error as Error).message)
  }
}

export async function pruneSites({ site, branch }: { site?: string; branch?: string }): Promise<void> {
  const sites = chosenSites(site)
  if (!branch) stop('Name the branch whose previews to delete: --branch feat/dark-mode, exactly as named.')
  if (branch === 'main') stop("main holds the live sites: prune only deletes another branch's previews.")
  const s3 = readLogin()
  try {
    for (const each of sites) {
      if (!(await bucketAnswers(s3, each.project))) {
        console.log(`${each.name}: no bucket "${each.project}", so no previews`)
        continue
      }
      console.log(`${each.name}: deleted ${await deleteUnder(s3, each.project, prefixFor(branch))} file(s) of ${branch}`)
    }
  } catch (error) {
    stop((error as Error).message)
  }
}
