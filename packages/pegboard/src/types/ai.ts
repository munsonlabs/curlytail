/** A thing to ask the AI: its text, or its text and its own icon. */
export type PromptSuggestion = string | { text: string; icon?: string }

export interface SuggestionItem {
  text: string
  icon: string
}
