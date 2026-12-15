import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tutorial } from './vite.js'

/** Files kept by name in a folder, as the server's storage: `read` (null when there's none) and `write`. */
function folderStorage(folder) {
  const at = (name) => join(folder, name)
  return {
    answers: async () => true,
    read: async (name) => {
      try {
        return readFileSync(at(name), 'utf8')
      } catch {
        return null
      }
    },
    write: async (name, text) => {
      mkdirSync(dirname(at(name)), { recursive: true })
      writeFileSync(at(name), text)
    },
  }
}

/** A Node request as the web's `Request`, which the server takes. */
async function asRequest(req) {
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  const body = ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks)
  return new Request(new URL(req.url, `http://${req.headers.host}`), { method: req.method, headers: req.headers, body })
}

/**
 * The studio's server, `@curlytail/server` from `tree`, run in the studio's dev server: Vite hands it `/api/` and
 * `/published/`, and it keeps what's published in `.live/` here. Locally there's no lock in front, so every request is
 * let in; deployed, the host's lock decides.
 */
export function studioServer(tree) {
  const storage = folderStorage(join(tutorial, '.live', tree, 'storage'))
  return {
    name: 'tutorial:studio-server',
    configureServer(server) {
      let handle
      server.middlewares.use(async (req, res, next) => {
        if (!/^\/(api|published)\//.test(req.url)) return next()
        try {
          handle ??= (await server.ssrLoadModule('@curlytail/server')).createHandler({ auth: () => true })
          const answer = await handle(await asRequest(req), { storage, page: () => new Response('Not here.', { status: 404 }) })
          res.writeHead(answer.status, Object.fromEntries(answer.headers))
          res.end(Buffer.from(await answer.arrayBuffer()))
        } catch (error) {
          next(error)
        }
      })
    },
  }
}
