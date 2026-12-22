import type { ProseCalloutKind } from '../../../../types/prose'

export interface ProseCalloutProps {
  kind?: ProseCalloutKind
  title?: string
  icon?: string
  to?: string
  ui?: { root?: string; arrow?: string }
}
