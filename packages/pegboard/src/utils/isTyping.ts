/**
 * Whether a key event happened while typing in a field, where keys are the field's own (Backspace
 * deletes a character, ⌘Z undoes typing): editors' shortcuts ignore those.
 */
export const isTyping = (event: Pick<Event, 'target'>): boolean =>
  !!(event.target as Element | null)?.closest?.('input, textarea, select, [contenteditable="true"]')
