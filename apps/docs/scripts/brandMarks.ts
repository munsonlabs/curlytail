import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite-plus'

/** The repo's brand marks (`buildtools/brand/marks/`), served at `/brand/marks/` as the site runs and written with its build. */
export function brandMarks(folder: string): Plugin {
  const marks = () => readdirSync(folder).filter((file) => file.endsWith('.svg'))
  return {
    name: 'docs:brand-marks',
    apply: (_config, { isSsrBuild }) => !isSsrBuild,
    configureServer(server) {
      server.middlewares.use('/brand/marks', (request, response, next) => {
        const file = request.url?.slice(1)
        if (!file || !marks().includes(file)) return next()
        response.setHeader('Content-Type', 'image/svg+xml')
        response.end(readFileSync(join(folder, file)))
      })
    },
    generateBundle() {
      for (const file of marks()) this.emitFile({ type: 'asset', fileName: `brand/marks/${file}`, source: readFileSync(join(folder, file)) })
    },
  }
}
