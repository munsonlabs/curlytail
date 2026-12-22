import type { PageTab } from '../../../shell/PageTabs/scripts/PageTabs.types'
import type { DocsHeading, DocsSearchItem, DocsTreeGroup } from '../../../../types/docsSite'

export interface DocsLayoutProps {
  tabs?: PageTab[]
  groups?: DocsTreeGroup[]
  headings?: DocsHeading[]
  search?: DocsSearchItem[]
  current?: string
  source?: string
  ui?: {
    root?: string
    header?: string
    logo?: string
    actions?: string
    tree?: string
    page?: string
    headings?: string
    footer?: string
  }
}

export interface DocsLayoutSlots {
  default?: () => unknown
  logo?: () => unknown
  actions?: () => unknown
  footer?: () => unknown
}
