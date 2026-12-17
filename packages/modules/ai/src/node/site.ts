import type { SiteRead } from '@munsonlabs/sitereader'

// A website as a request's section: its page's outline, as drawn or its markup alone, then what its CSS says of its
// look. Its pictures go with the request apart.
export const siteSection = ({ url, outline, drawn, look }: SiteRead) =>
  `<site url="${url}" drawn="${drawn}">\n<outline>\n${outline}\n</outline>\n<css>\n${JSON.stringify(look)}\n</css>\n</site>`
