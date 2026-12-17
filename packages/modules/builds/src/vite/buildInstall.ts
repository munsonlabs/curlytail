import { cp, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build } from 'vite'
import type { Alias } from 'vite'
import { elementConfig } from './elementBuild'
import { ELEMENT_SCRIPT } from './elementScript'
import { kitOf } from './kitOf'
import { readShared } from './readShared'
import { studioEntryConfig } from './studioEntry'
import { type AppJsonFields, readBuild, type WrittenAppJson, writeAppJson } from './writeAppJson'

export interface InstallBuild {
  root: string
  entry: string
  element?: string
  alias: Alias[]
  install: string
  app: AppJsonFields
}

// Built apart, then put in a folder named for its version, so a new build never changes one a page still has open.
export async function buildInstall({ root, entry, element, alias, install, app }: InstallBuild): Promise<WrittenAppJson> {
  const kits = await kitOf({ root, entry, alias })
  const work = await mkdtemp(join(tmpdir(), 'curlytail-build-'))
  try {
    const shared = await readShared(root, alias)
    await build(studioEntryConfig({ root, entry, alias, outDir: join(work, 'studio'), mode: 'production' }, shared))
    await writeFile(join(work, 'studio', 'kit.json'), JSON.stringify(kits.kit))
    for (const [webview, kit] of Object.entries(kits.webviews)) {
      await mkdir(join(work, 'webviews', webview), { recursive: true })
      await writeFile(join(work, 'webviews', webview, 'kit.json'), JSON.stringify(kit))
    }
    if (element) await build(elementConfig({ root, module: element, alias, outDir: join(work, 'element') }))
    const { files, version } = await readBuild(work)
    await cp(work, join(install, version), { recursive: true })
    if (element) await writeFile(join(install, 'element.js'), ELEMENT_SCRIPT)
    return await writeAppJson(install, app, { files, version, base: `${version}/` })
  } finally {
    await rm(work, { recursive: true, force: true })
  }
}
