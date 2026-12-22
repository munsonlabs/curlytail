import type { DocsHeading } from '../../../../types/docsSite'

/**
 * The heading being read: the last whose top has scrolled up past `offset` px from the top of the window, or the first
 * before any has. At the very bottom of the page it's the last, which may never reach that far up.
 */
export function headingInView(headings: DocsHeading[], offset: number): string | undefined {
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
  if (atBottom && window.scrollY > 0) return headings.at(-1)?.id
  let found = headings[0]?.id
  for (const heading of headings) {
    const top = document.getElementById(heading.id)?.getBoundingClientRect().top
    if (top !== undefined && top <= offset) found = heading.id
  }
  return found
}
