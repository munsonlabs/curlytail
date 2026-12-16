import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Handler, Settings, Storage } from '../types/index'
import { sendResponse, toRequest } from './requests'

export type NodeMiddleware = (req: IncomingMessage, res: ServerResponse, next: (error?: unknown) => void) => void

// In Node the process lasts, so one Storage serves every request.
export function toNodeMiddleware(handler: Pick<Handler, 'fetch'>, storage: Storage, env: Settings = {}): NodeMiddleware {
  return (req, res, next) => {
    toRequest(req)
      .then((request) => handler.fetch(request, { storage, env }))
      .then((response) => (response ? sendResponse(response, res) : next()))
      .catch(next)
  }
}
