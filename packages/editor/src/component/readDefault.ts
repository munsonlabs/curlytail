import type { ComponentProp } from '@curlytail/core'

export function readDefault(type: ComponentProp['type'], text: string): unknown {
  const trimmed = text.trim()
  if (!trimmed) return undefined
  if (type === 'string' || type === 'enum') return text
  if (type === 'number') return Number.isFinite(Number(trimmed)) ? Number(trimmed) : undefined
  try {
    const value: unknown = JSON.parse(trimmed)
    return (type === 'list' ? Array.isArray(value) : typeof value === 'object' && value !== null && !Array.isArray(value)) ? value : undefined
  } catch {
    return undefined
  }
}

export const defaultText = (value: unknown): string => (value === undefined ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value))
