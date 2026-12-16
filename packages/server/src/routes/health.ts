import { PATHS } from '@curlytail/sdk/api'
import { json } from '../answers'
import type { Router } from '../router'
import { LIBRARIES_FILE } from '../store/places'
import type { Storage } from '../types/index'

const answers = (storage: Storage) =>
  storage.read(LIBRARIES_FILE).then(
    () => true,
    () => false,
  )

export function healthRoutes(router: Router) {
  router.get(PATHS.health, async (_request, { storage }) => json({ ok: true, storage: await answers(storage) }))
}
