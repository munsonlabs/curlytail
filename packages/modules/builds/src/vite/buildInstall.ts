import { cp, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build } from 'vite'
import { elementConfig } from './elementBuild'
import { ELEMENT_SCRIPT } from './elementScript'
import { type Kits, kitOf } from './kitOf'
import { readShared } from './readShared'
import { studioEntryConfig } from './studioEntry'
import { type InstallPaths, installFrom, missingWebview, pagesIn, webviewConfig } from './webviewPage'
import { type AppJsonFields, readBuild, type WrittenAppJson, writeAppJson } from './writeAppJson'
import type { Resolving } from './resolving'

export interface InstallBuild {
  root: string
  entry: string
  element?: string
  webviews?: Record<string, string>
  resolving: Resolving
  // The site's build, and where the install and the webviews' pages are in it.
  site: string
  places: InstallPaths
  app: AppJsonFields
}

// After the pages, as a page's build empties its folder: each webview's beside its page.
export async function writeKits(folder: string, { kit, webviews }: Kits): Promise<void> {
  await mkdir(join(folder, 'studio'), { recursive: true })
  await writeFile(join(folder, 'studio', 'kit.json'), JSON.stringify(kit))
  for (const [webview, manifest] of Object.entries(webviews)) {
    await mkdir(join(folder, 'webviews', webview), { recursive: true })
    await writeFile(join(folder, 'webviews', webview, 'kit.json'), JSON.stringify(manifest))
  }
}

// Built apart, then put in a folder named for its version, so a new build never changes one a page still has open.
export async function buildInstall({ root, entry, element, webviews = {}, resolving, site, places, app }: InstallBuild): Promise<WrittenAppJson> {
  const install = join(site, places.base)
  const kits = await kitOf({ root, entry, resolving })
  const missing = missingWebview(webviews, kits.webviews)
  if (missing) throw new Error(missing)
  const work = await mkdtemp(join(tmpdir(), 'curlytail-build-'))
  try {
    const shared = await readShared(root, resolving)
    await build(studioEntryConfig({ root, entry, resolving, outDir: join(work, 'studio'), mode: 'production' }, shared))
    // A page in the install is opened three folders inside it, `<base><version>/webviews/<id>/`, its kit beside it; one at
    // `webviewsBase` is the site's, its kit left in the version for the studio.
    for (const [webview, page] of Object.entries(webviews)) {
      const outDir = places.webviewsBase ? join(site, places.webviewsBase, webview) : join(work, 'webviews', webview)
      await build(webviewConfig({ page: join(root, page), outDir, install: installFrom(webview, '../../../', places), mode: 'production' }))
    }
    await writeKits(work, kits)
    if (element) await build(elementConfig({ root, module: element, resolving, outDir: join(work, 'element') }))
    const { files, version } = await readBuild(work)
    await cp(work, join(install, version), { recursive: true })
    if (element) await writeFile(join(install, 'element.js'), ELEMENT_SCRIPT)
    return await writeAppJson(install, { ...app, webviews: pagesIn(`${version}/`, webviews, places) }, { files, version, base: `${version}/` })
  } finally {
    await rm(work, { recursive: true, force: true })
  }
}
