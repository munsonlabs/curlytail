export interface ReadAtMost {
  bytes: Uint8Array
  // There was more than `most`, which is left unread.
  cut: boolean
}

function joined(chunks: Uint8Array[], size: number): Uint8Array {
  const whole = new Uint8Array(size)
  let at = 0
  for (const chunk of chunks) {
    whole.set(chunk, at)
    at += chunk.length
  }
  return whole
}

/** A response's body, read no further than `most` bytes, however it's sent: one with no length is held to it too. */
export async function readAtMost(response: Response, most: number): Promise<ReadAtMost> {
  const reader = response.body?.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  while (reader) {
    const { done, value } = await reader.read()
    if (done) break
    if (size + value.length > most) {
      chunks.push(value.subarray(0, most - size))
      await reader.cancel()
      return { bytes: joined(chunks, most), cut: true }
    }
    chunks.push(value)
    size += value.length
  }
  return { bytes: joined(chunks, size), cut: false }
}
