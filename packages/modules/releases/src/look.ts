// A release's look as it's compared, the studio's and the server's alike.

const sorted = (value: object | undefined) => Object.fromEntries(Object.entries(value ?? {}).sort(([one], [other]) => one.localeCompare(other)))

const setWords = (words: object | undefined) =>
  sorted(Object.fromEntries(Object.entries(words ?? {}).filter(([, value]) => typeof value === 'string' && value.trim())))

export const themeText = (vars: object | undefined) => JSON.stringify(sorted(vars))

export function iconsText(icons: object | undefined) {
  const { base, custom, map } = (icons ?? {}) as { base?: unknown; custom?: object; map?: object }
  return JSON.stringify([typeof base === 'string' ? base : '', setWords(custom), setWords(map)])
}
