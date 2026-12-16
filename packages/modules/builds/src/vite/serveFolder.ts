import { existsSync, readFileSync, statSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { extname, join, normalize, sep } from 'node:path'

const TYPES: Record<string, string> = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.map': 'application/json',
}

function fileAt(folder: string, path: string): string | undefined {
  const file = normalize(join(folder, decodeURIComponent(path)))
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
