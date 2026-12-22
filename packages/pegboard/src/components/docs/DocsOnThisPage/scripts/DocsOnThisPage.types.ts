import type { DocsHeading } from '../../../../types/docsSite'

export interface DocsOnThisPageProps {
  headings: DocsHeading[]
  offset?: number
  label?: string
  ui?: { root?: string; title?: string; list?: string; link?: string }
}
