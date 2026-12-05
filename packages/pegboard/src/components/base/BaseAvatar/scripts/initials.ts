/** The first letters of a name's first and last words, in capitals: `Ada Lovelace` is `AL`, `Grace` is `G`. */
export function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const picked = words.length > 1 ? [words[0], words.at(-1)!] : words
  const firstLetter = (word: string) => new Intl.Segmenter().segment(word)[Symbol.iterator]().next().value!.segment
  return picked.map((word) => firstLetter(word).toLocaleUpperCase()).join('')
}
