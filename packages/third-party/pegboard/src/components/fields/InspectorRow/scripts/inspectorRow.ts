/**
 * Whether a row's value isn't its default, so it can be reset: `changed` when it's said, otherwise the value against
 * `defaultValue` (compared as JSON, so a list or an object with the same contents is the same), never for a row
 * without a default.
 */
export function canReset({ value, defaultValue, changed }: { value?: unknown; defaultValue?: unknown; changed?: boolean }): boolean {
  if (changed !== undefined) return changed
  if (defaultValue === undefined) return false
  return JSON.stringify(value) !== JSON.stringify(defaultValue)
}
