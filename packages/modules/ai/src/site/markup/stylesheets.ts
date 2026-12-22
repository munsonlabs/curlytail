/** Where a page's stylesheets are, as it links them: `rel="stylesheet"`, or with another word beside it (`preload stylesheet`). */
export function stylesheetHrefs(html: string): string[] {
  return [...html.matchAll(/<link\b[^>]*>/gi)]
    .map(([tag]) => tag)
    .filter((tag) => /rel=["']?[^"'>]*\bstylesheet/i.test(tag))
    .map((tag) => tag.match(/href=["']?([^"'\s>]+)/i)?.[1])
    .filter((href) => href !== undefined)
}
