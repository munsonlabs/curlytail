import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join, normalize, sep } from 'node:path'

const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }

function fileAt(folder, path) {
  const file = normalize(join(folder, decodeURIComponent(path)))
  if (!file.startsWith(folder + sep)) return undefined
  return existsSync(file) && statSync(file).isFile() ? file : undefined
}

/**
 * Middleware serving `folder`'s files at `at`, anything else passed on. Any origin may read them (the studio loads the
 * install from its own), and nothing keeps a copy: they're rebuilt as you work.
 */
export function serveFolder(at, folder) {
  return (req, res, next) => {
    const [path] = req.url.split('?')
    const file = path.startsWith(at) ? fileAt(folder, path.slice(at.length)) : undefined
    if (!file) return next()
    res.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.end(readFileSync(file))
  }
}
