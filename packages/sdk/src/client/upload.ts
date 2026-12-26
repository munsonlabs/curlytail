import { bytesAsBase64 } from '../api/files'

export const fileAsBase64 = async (file: Pick<Blob, 'arrayBuffer'>) => bytesAsBase64(new Uint8Array(await file.arrayBuffer()))
