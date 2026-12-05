/** Where an object's `"id": …` is in JSON as `JSON.stringify(value, null, 2)` writes it: its start, end and line. */
export function locateInJson(text, id) {
  const needle = `"id": ${JSON.stringify(id)}`
  const start = text.indexOf(needle)
  return start < 0 ? undefined : { start, end: start + needle.length, line: text.slice(0, start).split('\n').length - 1 }
}
