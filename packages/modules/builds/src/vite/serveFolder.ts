import { existsSync, readFileSync, statSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { extname, join, normalize, sep } from 'node:path'

const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.map': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
}

// A folder's address answers with its page, as a static host's does: a webview's.
function fileAt(folder: string, path: string): string | undefined {
  const file = normalize(join(folder, decodeURIComponent(path.endsWith('/') ? `${path}index.html` : path)))
  if (!file.startsWith(folder + sep)) return undefined
  return existsSync(file) && statSync(file).isFile() ? file : undefined
}

// Any origin may read it (the studio loads the install from its own), and nothing keeps a copy: it's rebuilt as you work.
export function serveFolder(at: string, folder: string) {
  return (request: IncomingMessage, response: ServerResponse, next: () => void) => {
    const [path = ''] = (request.url ?? '').split('?')
    const file = path.startsWith(at) ? fileAt(folder, path.slice(at.length)) : undefined
    if (!file) return next()
    response.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream')
    response.setHeader('Cache-Control', 'no-cache')
    response.setHeader('Access-Control-Allow-Origin', '*')
    response.end(readFileSync(file))
  }
}
