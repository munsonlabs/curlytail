/** A count with its word, the plural after any count but one: `1 widget`, `3 widgets`, `2 stories`. */
export const plural = (count: number, word: string, words = `${word}s`): string => `${count} ${count === 1 ? word : words}`
