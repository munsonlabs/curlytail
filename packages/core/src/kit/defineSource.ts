import type { ContextSourceOptions, SetupSource, SourceSpec } from '../types'
import { checkedSource } from './checkedSource'

export const defineSource = <Data = unknown, Page = unknown>(source: SourceSpec<Data, Page>): SetupSource<Data, Page> =>
  checkedSource(source as SourceSpec, 'defineSource') as SetupSource<Data, Page>

// The app's context, set up from it alone, so a page with no item reads it; open, so a path no field declares still reads.
export const defineContextSource = ({ id = 'app', label, fields = {} }: ContextSourceOptions = {}): SetupSource =>
  defineSource({ id, ...(label && { label }), open: true, fields, setup: ({ context }) => context })
