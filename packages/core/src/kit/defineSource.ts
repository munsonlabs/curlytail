import type { SetupSource, SourceSpec } from '../types'
import { checkedSource } from './checkedSource'

export const defineSource = <Data = unknown>(source: SourceSpec<Data>): SetupSource<Data> =>
  checkedSource(source as SourceSpec, 'defineSource') as SetupSource<Data>
