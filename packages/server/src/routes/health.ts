import { json } from '../answers'
import type { Router } from '../router'
import type { Storage } from '../types/index'

const answers = (storage: Storage) =>
  storage.read('libraries.json').then(
    () => true,
    () => false,
  )

export function healthRoutes(api: Router) {
  api.get('/api/health', async (_request, { storage }) => json({ ok: true, storage: await answers(storage) }))
}
