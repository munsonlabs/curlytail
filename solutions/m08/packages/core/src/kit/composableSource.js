/**
 * A source's `setup` from a composable an app already has: `use` is called as a component would call it, with props
 * `{ [as]: the item, index }`, read live from the widget's refs, so its computeds follow the item, and the app's context.
 */
export function composableSource({ use, as = 'item', ...source }) {
  const setup = ({ data, index, context }) =>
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
