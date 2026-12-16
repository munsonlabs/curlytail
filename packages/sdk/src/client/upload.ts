// A piece at a time: a whole file's bytes are too many arguments for one call.
export function bytesAsBase64(bytes: Uint8Array): string {
  let binary = ''
  for (let at = 0; at < bytes.length; at += 0x8000) binary += String.fromCharCode(...bytes.subarray(at, at + 0x8000))
  return btoa(binary)
}

export const fileAsBase64 = async (file: Pick<Blob, 'arrayBuffer'>) => bytesAsBase64(new Uint8Array(await file.arrayBuffer()))
