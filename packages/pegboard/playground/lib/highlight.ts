import { createHighlighter, type Highlighter } from 'shiki'

export type CodeLanguage = 'vue' | 'vue-html' | 'ts' | 'css' | 'shellscript'

let highlighter: Promise<Highlighter> | undefined

/**
 * Code as HTML, coloured as an editor colours it, for light and for dark at once: the page's own theme picks which
 * (`main.css`). Shiki and its grammars load the first time it's asked.
 */
export async function highlight(code: string, lang: CodeLanguage = 'vue'): Promise<string> {
  highlighter ??= createHighlighter({ themes: ['github-light', 'github-dark'], langs: ['vue', 'vue-html', 'ts', 'css', 'shellscript'] })
  return (await highlighter).codeToHtml(code, { lang, themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: 'light' })
}
