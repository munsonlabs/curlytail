import type { SiteRead } from '@munsonlabs/sitereader'

// A website as a request's section: its page's outline, as drawn or its markup alone, then what its CSS says of its
// look. Its pictures go with the request apart.
export const siteSection = ({ url, outline, drawn, look }: SiteRead) =>
  `${UNTRUSTED}\n<site url="${fenced(url)}" drawn="${drawn}">\n<outline>\n${fenced(outline)}\n</outline>\n<css>\n${fenced(JSON.stringify(look))}\n</css>\n</site>`

// A site that couldn't be read, said by its name.
export const unreadable = (url: string, error: Error) => new Error(`${siteName(url)} couldn’t be read: ${error.message}`, { cause: error })

// A site read for a job, each of the site reader's steps said as the studio's.
export async function siteFor(
  url: string | undefined,
  { site }: AiTools,
  step: (step: string) => void,
  signal?: AbortSignal,
): Promise<SiteRead | undefined> {
  if (!url) return undefined
  const reading = siteName(url)
  return site
    .readSite(url, signal, (sentence) => step(`${reading}: ${sentence.toLowerCase()}`))
    .catch((error: Error) => {
      throw unreadable(url, error)
    })
}
