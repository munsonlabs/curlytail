export type JsonRead<T> = { value: T; problem?: undefined } | { value?: undefined; problem: string }

export function readJson<T>(text: string): JsonRead<T> {
  try {
    return { value: JSON.parse(text) as T }
  } catch (error) {
    return { problem: `Not JSON: ${(error as Error).message}` }
  }
}

export const asJson = (value: unknown): string => JSON.stringify(value, null, 2)
