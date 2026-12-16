export function describeSample(sample: unknown, index: number): string {
  const data = (sample && typeof sample === 'object' ? sample : {}) as Record<string, unknown>
  const name = [data.title, data.name, data.id].find((value) => typeof value === 'string' && value)
  return (name as string | undefined) ?? `Sample ${index + 1}`
}
