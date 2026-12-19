import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Handler, Settings, Storage } from '../types/index'
import { leanWhenPublished } from './published'
import { sendResponse, toRequest } from './requests'
import { claimsThisMachine } from './thisMachine'

export type NodeMiddleware = (req: IncomingMessage, res: ServerResponse, next: (error?: unknown) => void) => void

// In Node the process lasts, so one Storage serves every request.
export function toNodeMiddleware(handler: Pick<Handler, 'fetch'>, storage: Storage, env: Settings = {}): NodeMiddleware {
  return (req, res, next) => {
    if (claimsThisMachine(req)) {
      sendResponse(Response.json({ error: 'This request names this machine as its host but came from another.' }, { status: 403 }), res).catch(next)
      return
    }
    toRequest(req)
      .then(async (request) => {
        const response = await handler.fetch(request, { storage, env })
        return response && leanWhenPublished(request, response)
      })
      .then((response) => (response ? sendResponse(response, res) : next()))
      .catch(next)
  }
}
