/** `"Breaking news!"` as `breaking-news`: lowercase letters and digits, dashes between. */
export const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

/** `base` when it's free, else `base-2`, `base-3`… */
export function freeId(taken, base) {
  if (!taken.has(base)) return base
  let n = 2
  while (taken.has(`${base}-${n}`)) n++
  return `${base}-${n}`
}
