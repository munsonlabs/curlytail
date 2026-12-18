import { sendResponse, toRequest } from './requests.js'

/**
 * The handler as Node middleware, `(req, res, next)`, for Vite's dev server or any Connect app: its own paths answered,
 * every other passed to `next()`. In Node the process lasts, so one `storage` serves every request.
 */
export function toNodeMiddleware(handler, storage) {
  return (req, res, next) => {
    toRequest(req)
      .then((request) => handler.fetch(request, { storage }))
      .then((response) => (response ? sendResponse(response, res) : next()))
      .catch(next)
  }
}
