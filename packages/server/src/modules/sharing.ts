import { accessIn } from '../access/access'
import { librariesSeen } from '../access/libraryRole'
import type { AskedIn, SharingServerContract } from '@curlytail/sdk/server'
import { requestOf } from '../store/moduleStore'

export const SHARING = 'sharing'

/** The server's own service to every module: the libraries the person a route answers may see, as `/api/libraries` lists them. */
export const sharing = {
  async libraries({ store }: AskedIn) {
    const request = requestOf(store, SHARING)
    return librariesSeen(request.store, accessIn(request.access))
  },
} satisfies SharingServerContract
