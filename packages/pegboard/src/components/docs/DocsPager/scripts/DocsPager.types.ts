import type { DocsLink } from '../../../../types/docsSite'

export interface DocsPagerProps {
  previous?: DocsLink
  next?: DocsLink
  label?: string
  ui?: { root?: string; link?: string }
}
