const digestOf = async (text: string) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))

// Compared as digests, every byte of both, so how long a wrong token takes to refuse says nothing of how near it came,
// nor how long the right one is.
export async function sameToken(given: string, expected: string): Promise<boolean> {
  const [a, b] = await Promise.all([digestOf(given), digestOf(expected)])
  let difference = 0
  for (let at = 0; at < b.length; at++) difference |= a[at] ^ b[at]
  return difference === 0
}
