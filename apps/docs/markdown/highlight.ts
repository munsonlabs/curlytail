import { createHighlighter, type Highlighter } from 'shiki'

// The languages the pages write code in, by the name a fence gives (`ts`, `bash`); anything else is drawn plain.
const LANGUAGES = ['ts', 'js', 'vue', 'html', 'css', 'json', 'bash', 'dockerfile']

let highlighter: Promise<Highlighter> | undefined

/**
 * Code as HTML, coloured for light and for dark at once (`defaultColor: false`), which pegboard's `ProseCode` draws in
 * the page's theme. Shiki and its grammars are loaded the first time it's asked.
 */
export async function highlight(code: string, language: string): Promise<string> {
  highlighter ??= createHighlighter({ themes: ['github-light', 'github-dark'], langs: LANGUAGES })
  const lang = LANGUAGES.includes(language) ? language : 'text'
  return (await highlighter).codeToHtml(code, { lang, themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false })
}
