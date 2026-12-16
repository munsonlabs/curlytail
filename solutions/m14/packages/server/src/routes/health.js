import { json } from '../answers.js'

/** `GET /api/health`: that the server answers, and whether its storage does. */
export function healthRoutes(router) {
  router.get('/api/health', async (_request, { storage }) => json({ ok: true, storage: await storage.answers() }))
}
