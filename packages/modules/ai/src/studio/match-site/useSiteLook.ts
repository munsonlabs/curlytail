import type { TokenValues } from '@curlytail/core'
import { isRecord } from '@curlytail/core/definitions'
import type { Editor } from '@curlytail/editor'
import { siteName } from '@curlytail/sdk/addresses'
import type { FontUpload } from '@curlytail/sdk/client'
import { plural } from '../../requests/plural'
import type { AiCall } from '../../types/index'
import type { RunLog } from '../prompt/runLog'
import { useGenerated } from '../prompt/useGenerated'
import { SITE_TOKENS, siteAddress } from './siteTokens'

interface ThemeAnswer {
  vars?: TokenValues
  note?: string
  fonts?: FontUpload[]
}

// The look as it was, on the theme the tab was on: every widget's, or the open one's.
interface Waiting {
  scope: Editor['themeScope']
  before: TokenValues | undefined
}

interface SiteLookOptions {
  editor: Editor
  call: () => AiCall | undefined
  keepFonts: (fonts: FontUpload[]) => Promise<void>
  log: RunLog
}

// The look is set whether or not its fonts can be kept.
async function fontsKept(keepFonts: SiteLookOptions['keepFonts'], fonts: FontUpload[]) {
  if (!fonts.length) return ''
  try {
    await keepFonts(fonts)
    return fonts.length === 1 ? 'Copied its font file.' : `Copied its ${fonts.length} font files.`
  } catch (error) {
    return `Its fonts weren’t copied: ${(error as Error).message}`
  }
}

// Match a website: a site's colours, fonts and corners as the kit's tokens, onto whichever theme the tab is on, and
// the site's own font files kept with the library. It waits to be kept or discarded, as any answer does.
export function useSiteLook({ editor, call, keepFonts, log }: SiteLookOptions) {
  function setLook(scope: Waiting['scope'], vars: TokenValues | undefined) {
    if (scope === 'library') return editor.setVars(vars ?? {})
    editor.apply((draft) => {
      if (vars) draft.vars = vars
      else delete draft.vars
    })
  }
  const generated = useGenerated<Waiting>({ call, log, putBack: ({ scope, before }) => setLook(scope, before) })

  async function run(typed: string): Promise<boolean> {
    if (!typed.trim() || generated.running.value) return false
    const url = siteAddress(typed)
    const about = URL.canParse(url) ? siteName(url) : typed.trim()
    const scope = editor.themeScope
    return generated.ask<ThemeAnswer, TokenValues>(log.start({ mode: 'look', prompt: typed.trim(), about }), {
      noAi: 'No AI is connected to match a website.',
      firstStep: `Reading ${about}`,
      request: () => ({ url, tokens: SITE_TOKENS }),
      check: ({ vars }) => (isRecord(vars) ? { passed: vars as TokenValues } : { problems: ['It answers the look as the kit’s tokens (vars).'] }),
      accept: async (vars, answer) => {
        const before = scope === 'library' ? editor.vars : editor.selected?.vars
        setLook(scope, { ...before, ...vars })
        generated.review.value = { scope, before }
        const fonts = await fontsKept(keepFonts, answer.fonts ?? [])
        return {
          waiting: true,
          note: answer.note || 'Matched.',
          summary: [`${plural(Object.keys(vars).length, 'token')} set.`, fonts].join(' ').trim(),
        }
      },
    })
  }

  return { ...generated, run }
}

export type SiteLook = ReturnType<typeof useSiteLook>
