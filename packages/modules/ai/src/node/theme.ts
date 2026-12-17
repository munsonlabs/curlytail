import { summariseCss } from '@munsonlabs/sitereader'
import { siteName } from '@munsonlabs/sitereader/names'
import { modelFor } from './models'
import { type Progress, oneSteps, stepper } from './progress'
import { fontsFor } from './siteFonts'
import type { AiTools } from './tools'

// A website's look as the kit's tokens, at `/api/theme`: its most used colours, fonts and radii mapped onto them by a
// small model, and the site's own files for the fonts it picked copied back as uploads the library can keep.

export interface ThemeAsked {
  url: string
  tokens: { name: string; description?: string }[]
}

// Held to light-dark() by the schema, so they follow the scheme.
const SCHEME_COLOURS = ['--w-bg', '--w-surface', '--w-text', '--w-muted', '--w-border', '--w-accent-contrast']

const SYSTEM = `You turn a website's CSS into a Curlytail theme. You get the design tokens a Curlytail widget can set, and a summary of a site's CSS: its colours, fonts, radii and custom properties, each with how often it's used. Answer with the tokens that make a widget look like it belongs on that site, and a one-sentence note on what you picked.

- Set only tokens you have evidence for. Leave out any the site says nothing about.
- Colours: the body background and text, the brand colour as the accent (the colour of links and buttons, not of the text), a readable on-accent colour, a muted text colour, and a border. A colour that should change in dark mode (bg, surface, text, muted, border, accent-contrast) is written light-dark(<light>, <dark>): use the site's own dark values if it has them, else pick fitting ones.
- Fonts: the body and heading font stacks as the site writes them, ending in a generic family. fontFiles are the families the site ships its own font files for: when the body or heading font is one of them, start the stack with that name exactly as listed. Never a var(): a widget has none of the site's custom properties, so write the family a variable stands for.
- Radii: the site's small, medium and large corner radii.`

function themeSchema(names: readonly string[]) {
  const valueFor = (name: string) => (SCHEME_COLOURS.includes(name) ? { type: 'string', pattern: '^light-dark\\(.+\\)$' } : { type: 'string' })
  return {
    type: 'object',
    properties: {
      vars: { type: 'object', properties: Object.fromEntries(names.map((name) => [name, valueFor(name)])), additionalProperties: false },
      note: { type: 'string', description: 'One sentence on what you picked.' },
    },
    required: ['vars', 'note'],
  }
}

// Only the tokens asked about, each a value a theme can hold: the schema says so, but an answer can stray from it.
const asked = (vars: Record<string, unknown>, tokens: ThemeAsked['tokens']) =>
  Object.fromEntries(
    Object.entries(vars).filter(
      ([name, value]) => tokens.some((token) => token.name === name) && typeof value === 'string' && !/url\(|expression\(/i.test(value),
    ),
  ) as Record<string, string>

export async function extractTheme({ url, tokens }: ThemeAsked, signal: AbortSignal | undefined, progress: Progress | undefined, tools: AiTools) {
  if (typeof url !== 'string' || !URL.canParse(url)) throw new Error('Say which site to match: its address, https://…')
  if (!Array.isArray(tokens) || !tokens.length) throw new Error('Send the tokens a widget can set.')
  const step = stepper(progress)
  step('Reading the site’s styles')
  const {
    page,
    css,
    fonts: faces,
  } = await tools.site.pageCss(url, signal).catch((error: Error) => {
    throw new Error(`${siteName(url)} couldn’t be read: ${error.message}`, { cause: error })
  })
  const families = [...new Set(faces.map((face) => face.family))]
  const answer = (await tools.ask(
    {
      ...modelFor('theme'),
      system: SYSTEM,
      content: [
        {
          type: 'text',
          text: `<tokens>\n${JSON.stringify(tokens)}\n</tokens>\n\n<site url="${page.url.href}">\n${JSON.stringify({ ...summariseCss(page.text, css), fontFiles: families })}\n</site>`,
        },
      ],
      schema: themeSchema(tokens.map((token) => token.name)),
      onProgress: oneSteps(step, 'Choosing the look'),
    },
    signal,
  )) as { vars?: Record<string, string>; note?: string } | undefined
  if (!answer?.vars) throw new Error('The AI answered without a theme.')
  const vars = asked(answer.vars, tokens)
  step('Copying its fonts')
  return { ...answer, vars, fonts: await fontsFor(vars, faces, tools, signal) }
}
