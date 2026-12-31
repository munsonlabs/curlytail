import type { TokenValues } from '@curlytail/core'
import { tokenVars } from '@curlytail/core/editing'
import { lookProblems } from '../../requests/look'
import { plural } from '../../requests/plural'
import type { AgentTool } from '../../types/index'
import type { KitOf } from '../libraryKit'
import { json, refused } from './kitTools'
import type { ToolsStudio } from './studioTools'

// A library's look for an agent: the kit's tokens it sets over the kit's theme, read, and set from a design's variables.

const LIBRARY = { type: 'string', description: "The library's id." }

export function readTheme(studio: Pick<ToolsStudio, 'theme'>): AgentTool {
  return {
    name: 'read_theme',
    description: "A library's look: the kit's tokens it sets, by name (--w-accent), over the kit's theme. describe_kit lists every token.",
    inputSchema: { type: 'object', properties: { library: LIBRARY }, required: ['library'] },
    run: async ({ library }) => json(await studio.theme(String(library))),
  }
}

// The look with `given` over it, a token given null put back to the kit's.
function changedLook(look: TokenValues, given: Record<string, unknown>): TokenValues {
  const changed: Record<string, unknown> = { ...look, ...given }
  return Object.fromEntries(Object.entries(changed).filter(([, value]) => value !== null)) as TokenValues
}

export function saveTheme(kitOf: KitOf, studio: Pick<ToolsStudio, 'theme' | 'saveTheme'>): AgentTool {
  return {
    name: 'save_theme',
    description:
      "Sets tokens of a library's look, the rest kept, when each is one of the kit's tokens with a CSS value: a design's colour, type and spacing variables. null puts a token back to the kit's.",
    inputSchema: {
      type: 'object',
      properties: {
        library: LIBRARY,
        vars: { type: 'object', description: 'Tokens by name (--w-accent, or accent), each a CSS value or null.', additionalProperties: true },
      },
      required: ['library', 'vars'],
    },
    run: async (args) => {
      const library = String(args.library)
      if (typeof args.vars !== 'object' || args.vars === null) return refused('Give vars: the tokens to set, by name.')
      const given = tokenVars(args.vars as TokenValues) as Record<string, unknown>
      const set = Object.fromEntries(Object.entries(given).filter(([, value]) => value !== null))
      const problems = lookProblems(await kitOf(library), set)
      if (problems.length) return refused(`Not saved:\n${problems.join('\n')}`)
      await studio.saveTheme(library, changedLook(await studio.theme(library), given))
      return `Saved ${plural(Object.keys(given).length, 'token')} to ${library}'s look.`
    },
  }
}
