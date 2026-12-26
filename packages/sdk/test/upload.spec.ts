import { describe, expect, it } from 'vite-plus/test'
import { bytesAsBase64 } from '@curlytail/sdk/api'
import { fileAsBase64 } from '@curlytail/sdk/client'

describe('a file, read to upload', () => {
  it('is its bytes as base64, however many there are', async () => {
    const bytes = Uint8Array.from({ length: 100_000 }, (_, at) => at % 256)
    const sent = await fileAsBase64(new Blob([bytes]))
    expect(Uint8Array.from(atob(sent), (char) => char.charCodeAt(0))).toEqual(bytes)
    expect(bytesAsBase64(new TextEncoder().encode('PK'))).toBe('UEs=')
  })
})
