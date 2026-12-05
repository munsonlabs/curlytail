import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    "A gradient's stops on a bar, in `GradientEditor`: a handle each, dragged along it (or moved with ← →, Shift for ten), Delete taking it away; a click on the bar adds a stop there. It only says what's asked: `select(index)`, `move(position, options)` for the selected stop (a drag's moves after its first `{ record: false }`), `add(position)` and `remove()`.",
  props: {
    stops: 'The stops, each `{ colour, position }`, the position a percentage.',
    selected: 'Which stop is selected, by its place in `stops`.',
    colourOf: "Turns a colour's value into one to draw (a token into its colour).",
  },
}
