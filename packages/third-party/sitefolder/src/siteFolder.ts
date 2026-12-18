import { readFile, stat } from 'node:fs/promises'
import { join, resolve, sep } from 'node:path'
import { typeOf } from './types'

export interface SiteFolderOptions {
  // Paths whose files never change (a bundler's hashed `assets/`), cached for good; any other is asked about each time.
  immutable?: RegExp
}

const FOR_GOOD = 'public, max-age=31536000, immutable'

const text = (body: string, status: number, headers: Record<string, string> = {}) =>
  new Response(body, { status, headers: { 'content-type': 'text/plain; charset=utf-8', ...headers } })

// The path's names, or none for one that isn't a file's: undecodable, a NUL, `..`, or a hidden name.
function namesIn(pathname: string): string[] | undefined {
  let path: string
  try {
    path = decodeURIComponent(pathname)
  } catch {
    return undefined
  }
  const names = path.split('/').filter(Boolean)
  return path.includes('\0') || names.some((name) => name.startsWith('.') || name.includes('\\')) ? undefined : names
}

async function fileAt(path: string) {
  const found = await stat(path).catch(() => undefined)
  if (found?.isDirectory()) return fileAt(join(path, 'index.html'))
  return found?.isFile() ? { path, size: found.size, modified: found.mtimeMs } : undefined
}

// A browser opening a page asks for HTML; a script or a picture that isn't there is a 404, never the page.
const opensAPage = (request: Request, names: string[]) =>
  (request.headers.get('accept') ?? '').includes('text/html') && !/\.[a-z0-9]+$/i.test(names.at(-1) ?? '')

// The folder's files answered as `fetch` answers: a folder's address its `index.html`, and a page address it hasn't
// its top `index.html`, for the app's router.
export function siteFolder(folder: string, { immutable }: SiteFolderOptions = {}) {
  const root = resolve(folder)
  return async (request: Request): Promise<Response> => {
    if (request.method !== 'GET' && request.method !== 'HEAD') return text('Only GET and HEAD here.', 405, { allow: 'GET, HEAD' })
    const pathname = new URL(request.url).pathname
    const names = namesIn(pathname)
    if (!names) return text('Not found.', 404)
    const asked = join(root, ...names)
    if (asked !== root && !asked.startsWith(root + sep)) return text('Not found.', 404)
    const file = (await fileAt(asked)) ?? (opensAPage(request, names) ? await fileAt(join(root, 'index.html')) : undefined)
    if (!file) return text('Not found.', 404)
    const etag = `W/"${file.size.toString(36)}-${Math.trunc(file.modified).toString(36)}"`
    const headers = {
      'content-type': typeOf(file.path),
      etag,
      'cache-control': file.path === asked && immutable?.test(pathname) ? FOR_GOOD : 'no-cache',
    }
    if (request.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers })
    const body = request.method === 'HEAD' ? null : await readFile(file.path)
    return new Response(body, { headers: { ...headers, 'content-length': String(file.size) } })
  }
}
