import { json } from '../answers'
import type { Router } from '../router'

export function healthRoutes(api: Router) {
  api.get('/api/health', async (_request, { storage }) => json({ ok: true, storage: await storage.answers() }))
}
