import { existsSync } from 'node:fs'
import { createServer } from 'node:http'
import { join } from 'node:path'
import { siteFolder } from '@munsonlabs/sitefolder'
import { basicAuth } from '../auth/basicAuth.js'
import { createHandler } from '../handler.js'
import { sendResponse, toRequest } from './requests.js'

function lockOf(password, auth) {
  if (password && auth) throw new Error('[curlytail] serveStudio takes password or auth, not both: a studio is locked with one.')
  if (!password && !auth) throw new Error('[curlytail] serveStudio needs a lock: password, as (env) => env.STUDIO_PASSWORD, or an auth.')
  return password ? basicAuth(password) : auth
}

/**
 * The built studio's pages (`pages`, its `dist/`) and its server on one port, on any Node host or in a container: the
 * handler a Worker runs, its page the folder's files. Everything but what's published is behind `password` or `auth`.
 * Answers its `url` and `close()`.
 */
export async function serveStudio({ storage, pages, port = 8787, host, password, auth, origins, modules, env = process.env }) {
  const lock = lockOf(password, auth)
  if (!existsSync(join(pages, 'index.html'))) throw new Error(`[curlytail] serveStudio's pages, ${pages}, have no index.html: build the studio first.`)
  const handle = createHandler({ auth: lock, origins, modules })
  // A bundler's hashed files never change.
  const page = siteFolder(pages, { immutable: /^\/assets\// })
  const server = createServer((req, res) => {
    toRequest(req)
      .then((request) => handle(request, { storage, env, page }))
      .then((response) => sendResponse(response, res))
      .catch((error) => {
        console.error('[curlytail-server]', error)
        res.statusCode = 500
        res.end('The server failed; its log says why.')
      })
  })
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, host, resolve)
  })
  const close = () => new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())))
  return { server, url: `http://localhost:${server.address().port}`, close }
}
