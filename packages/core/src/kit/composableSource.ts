import type { ComposableSource, SetupSource, SetupArgs } from '../types'

// Getters, so the composable reads the widget's refs each time it asks, and its computeds follow the item.
export function composableSource({ use, as = 'item', ...source }: ComposableSource): SetupSource {
  const setup = ({ data, index, context }: SetupArgs) =>
    use(
      {
        get [as]() {
          return data.value
        },
        get index() {
          return index.value
        },
      },
      context,
    )
  return { ...source, setup }
}
