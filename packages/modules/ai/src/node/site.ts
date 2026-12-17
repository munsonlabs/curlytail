import type { SiteRead } from '@munsonlabs/sitereader'

// A website as a request's section: its page's outline, as drawn or its markup alone, then what its CSS says of its
// look. Its pictures go with the request apart.
export const siteSection = ({ url, outline, drawn, look }: SiteRead) =>
  `${UNTRUSTED}\n<site url="${fenced(url)}" drawn="${drawn}">\n<outline>\n${fenced(outline)}\n</outline>\n<css>\n${fenced(JSON.stringify(look))}\n</css>\n</site>`
