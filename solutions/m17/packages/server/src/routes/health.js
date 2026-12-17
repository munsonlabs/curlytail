import { PATHS } from '@curlytail/sdk/api'
import { json } from '../answers.js'

const answers = (storage) =>
  storage.read('libraries.json').then(
    () => true,
    () => false,
  )

/** `GET /api/health`: that the server answers, and whether its storage does. */
export function healthRoutes(router) {
  router.get(PATHS.health, async (_request, { storage }) => json({ ok: true, storage: await answers(storage) }))
}
