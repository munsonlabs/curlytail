import type { PromptSuggestion, SuggestionItem } from '../types/ai'

/**
 * Whether a key pressed in a prompt sends it: ⌘↵ (Ctrl+↵ off a Mac), as its button's key says. Enter alone is a new
 * line, and an Enter that finishes composing a character (in Japanese, say) is neither.
 */
export function isSendKey(event: Pick<KeyboardEvent, 'key' | 'metaKey' | 'ctrlKey' | 'isComposing'>): boolean {
  return event.key === 'Enter' && (event.metaKey || event.ctrlKey) && !event.isComposing
}

/**
 * Suggestions as a prompt lists them, each `{ text, icon }`: a string is its text, with `icon`.
 * @param icon The icon of a suggestion that doesn't name its own.
 */
export function suggestionItems(suggestions: PromptSuggestion[], icon: string): SuggestionItem[] {
  return suggestions.map((suggestion) => {
    if (typeof suggestion === 'string') return { text: suggestion, icon }
    if (typeof suggestion?.text !== 'string') throw new Error('[pegboard] A suggestion is a string, or { text, icon }.')
    return { text: suggestion.text, icon: suggestion.icon ?? icon }
  })
}
