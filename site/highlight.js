/**
 * A small highlighter for the site's code: JavaScript, Vue, JSON and a shell. Code is split into tokens (a comment, a
 * string, a keyword, a number, a tag, a function's name), then into lines, each a list of `{ kind, text }`, so a
 * multi-line comment stays a comment on every line.
 */

const KEYWORDS = new Set(
  'import export from const let var function return if else for of in new throw try catch finally async await default class extends typeof instanceof true false null undefined this while do switch case break continue interface keyof readonly satisfies'.split(
    ' ',
  ),
)

const TOKEN =
  /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|<!--[\s\S]*?-->|#[^\n]*)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|(<\/?[A-Za-z][\w-]*|\/?>)|\b(\d+(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)/g

/** `code` as tokens, `{ kind, text }`, with plain text between them. `lang` 'sh' reads `#` as a comment. */
function tokensOf(code, lang) {
  const tokens = []
  let last = 0
  for (const match of code.matchAll(TOKEN)) {
    const [text, comment, string, tag, number, fn, word] = match
    if (match.index > last) tokens.push({ kind: 'plain', text: code.slice(last, match.index) })
    last = match.index + text.length
    if (comment && (lang === 'sh' || !comment.startsWith('#'))) tokens.push({ kind: 'comment', text })
    else if (comment) tokens.push({ kind: 'plain', text })
    else if (string) tokens.push({ kind: 'string', text })
    else if (tag) tokens.push({ kind: lang === 'js' || lang === 'ts' || lang === 'json' ? 'plain' : 'tag', text })
    else if (number) tokens.push({ kind: 'number', text })
    else if (fn) tokens.push({ kind: KEYWORDS.has(fn) ? 'keyword' : 'fn', text })
    else if (word) tokens.push({ kind: KEYWORDS.has(word) ? 'keyword' : 'plain', text })
  }
  if (last < code.length) tokens.push({ kind: 'plain', text: code.slice(last) })
  return tokens
}

/** `code` as lines of tokens, ready to draw. */
export function highlight(code, lang = 'js') {
  const lines = [[]]
  for (const token of tokensOf(code.replace(/\n$/, ''), lang)) {
    const parts = token.text.split('\n')
    parts.forEach((part, at) => {
      if (at > 0) lines.push([])
      if (part) lines.at(-1).push({ kind: token.kind, text: part })
    })
  }
  return lines
}
