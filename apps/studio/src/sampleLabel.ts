export function sampleLabel(sample: unknown, at: number): string {
  const { title, id } = (sample ?? {}) as { title?: unknown; id?: unknown }
  if (typeof title === 'string') return title
  return typeof id === 'string' ? id : `Sample ${at + 1}`
}
