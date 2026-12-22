import { existsSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite-plus'
import { iconsNamed, lucideSvgs } from './icons.ts'
import { readSite, type ReadPage } from './readSite.ts'
import { highlightedSamples, sampleFiles } from './samples.ts'
import type { Site } from '../src/types/site.ts'
import { rawMarkdown } from '../scripts/siteFiles.ts'

const SITE = 'virtual:docs-site'
const ICONS = 'virtual:docs-icons'
const SAMPLES = 'virtual:docs-samples'

/**
 * A page's module: its Markdown as a Vue component, drawn inside the site's `MarkdownPage`. Its code is in its script,
 * each `<` written `\u003c` there, so a `</script>` in an example doesn't end it.
 */
function pageComponent({ page, rendered }: ReadPage): string {
  const imports = rendered.siteComponents.map((name) => `import ${name} from '@/markdown/${name}.vue'`)
  return `<template>
<MarkdownPage path="${page.path}">
${rendered.template}
</MarkdownPage>
</template>

<script setup lang="ts">
import { ProseCallout, ProseCode, ProseSteps } from '@curlytail/pegboard'
import MarkdownPage from '@/MarkdownPage.vue'
${imports.join('\n')}

const code = ${JSON.stringify(rendered.code).replaceAll('<', '\\u003c')}
</script>
`
}

/** The site's map for the page: its pages, tabs and tree, and each page's module to load by its address. */
function siteModule(root: string, site: Site): string {
  const loaders = site.pages.map((page) => `  ${JSON.stringify(page.path)}: () => import(${JSON.stringify(join(root, page.file))}),`)
  return `export const site = ${JSON.stringify(site)}\n\nexport const loaders = {\n${loaders.join('\n')}\n}\n`
}

// The page a `/raw/<page>.md` address is for: `/raw/index.md` is the home page.
function rawPagePath(url = ''): string | undefined {
  const path = url.split('?')[0].match(/^\/raw(\/.+)\.md$/)?.[1]
  return path === '/index' ? '/' : path
}

/**
 * The site's pages from `content/`: `virtual:docs-site` its map, each `.md` a Vue component (`@vitejs/plugin-vue`
 * compiles it after), `virtual:docs-icons` every icon it draws, and `virtual:docs-samples` the home page's sample code,
 * highlighted. Read again when a page or a sample changes. The dev server answers each page's `/raw/<page>.md` as the
 * build writes it.
 */
export function markdownSite(root: string): Plugin {
  let reading: ReturnType<typeof readSite> | undefined
  const read = () => (reading ??= readSite(root))

  return {
    name: 'docs:markdown',
    enforce: 'pre',
    resolveId: (id) => ([SITE, ICONS, SAMPLES].includes(id) ? `\0${id}` : null),
    async load(id) {
      if (id === `\0${SITE}`) return siteModule(root, (await read()).site)
      if (id === `\0${ICONS}`) {
        const { site } = await read()
        return `export default ${JSON.stringify(await lucideSvgs(iconsNamed(root, site)))}\n`
      }
      if (id === `\0${SAMPLES}`) {
        const files = sampleFiles(root)
        for (const file of files) this.addWatchFile(file)
        return `export default ${JSON.stringify(await highlightedSamples(files))}\n`
      }
      if (!id.endsWith('.md')) return null
      const found = (await read()).pages.find(({ page }) => join(root, page.file) === id)
      if (!found) return null
      const missing = found.rendered.siteComponents.filter((name) => !existsSync(join(root, 'src/markdown', `${name}.vue`)))
      if (missing.length) this.error(`${found.page.file} names ${missing.join(', ')}, which src/markdown/ hasn't.`)
      return pageComponent(found)
    },
    configureServer(server) {
      server.watcher.add(join(root, 'content'))
      server.watcher.on('all', (_event, file) => {
        if (!file.startsWith(join(root, 'content'))) return
        reading = undefined
        server.moduleGraph.invalidateAll()
        server.ws.send({ type: 'full-reload' })
      })
      server.middlewares.use(async (request, response, next) => {
        const path = rawPagePath(request.url)
        const found = path && (await read()).pages.find(({ page }) => page.path === path)
        if (!found) return next()
        response.setHeader('Content-Type', 'text/markdown; charset=utf-8')
        response.end(rawMarkdown(found, `http://${request.headers.host}`))
      })
    },
  }
}
