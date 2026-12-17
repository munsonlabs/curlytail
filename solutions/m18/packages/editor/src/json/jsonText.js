/** A widget as the JSON panel shows it. */
export const jsonOf = (definition) => JSON.stringify(definition, null, 2)

/** The text typed into the JSON panel as a widget: `{ definition }`, or `{ error }` saying why it isn't one. */
export function definitionFrom(text) {
  let value
  try {
    value = JSON.parse(text)
  } catch (error) {
    return { error: `Not JSON yet: ${error.message}` }
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { error: 'A widget is an object: { "id", "root", … }' }
  if (typeof value.id !== 'string' || !value.id) return { error: 'A widget needs an id' }
  if (!value.root || typeof value.root !== 'object') return { error: 'A widget needs a root' }
  return { definition: value }
}
