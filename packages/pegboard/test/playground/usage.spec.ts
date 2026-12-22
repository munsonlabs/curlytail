import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { describe, expect, it } from 'vite-plus/test'
import { babelParse, compileScript, compileTemplate, parse } from '@vue/compiler-sfc'
import { docsFor } from '../../playground/lib/api'
import { ENTRIES } from '../../playground/lib/catalogue'
import type { ComponentDocs } from '../../src/types/docs'

const ENTRY_POINTS: Record<string, Record<string, unknown>> = {
  '@curlytail/pegboard': await import('../../src/index'),
  '@curlytail/pegboard/drag': await import('../../src/features/drag/index'),
  '@curlytail/pegboard/docks': await import('../../src/features/docks/index'),
  '@curlytail/pegboard/tour': await import('../../src/features/tour/index'),
  '@curlytail/pegboard/devices': await import('../../src/features/devices/index'),
  '@curlytail/pegboard/tree': await import('../../src/features/tree/index'),
  '@curlytail/pegboard/json': await import('../../src/features/json/index'),
}
const EXPORTED = new Set(Object.values(ENTRY_POINTS).flatMap((entry) => Object.keys(entry)))

const PART_DOCS: Record<string, ComponentDocs> = import.meta.glob('../../src/**/*.docs.ts', { import: 'docs', eager: true })
const partName = (path: string) => path.split('/').at(-1)!.replace('.docs.ts', '')
// A piece only its part draws (a tree's row, a sheet's row) isn't exported, so there's nothing for an app to write.
const PARTS = Object.entries(PART_DOCS)
  .map(([path, docs]) => ({ name: partName(path), docs }))
  .filter(({ name }) => EXPORTED.has(name))

const USAGES = [...new Set([...PARTS.map(({ name }) => name), ...ENTRIES.map((entry) => entry.api[0])])]
  .map((name) => ({ name, usage: docsFor(name).usage ?? '' }))
  .filter(({ usage }) => usage)

interface Import {
  from: string
  name: string
  typeOnly: boolean
}

function importsOf(script: string): Import[] {
  const program = babelParse(script, { sourceType: 'module', plugins: ['typescript'] }).program
  return program.body.flatMap((statement) =>
    statement.type === 'ImportDeclaration'
      ? statement.specifiers.map((specifier) => ({
          from: statement.source.value,
          name: specifier.type === 'ImportSpecifier' && specifier.imported.type === 'Identifier' ? specifier.imported.name : specifier.local.name,
          typeOnly: statement.importKind === 'type' || (specifier.type === 'ImportSpecifier' && specifier.importKind === 'type'),
        }))
      : [],
  )
}

const WRONG_USAGE = `<script setup lang="ts">
import { BaseIcon } from '@curlytail/pegboard'
</script>

<template>
  <BaseIcon />
</template>`

const componentTags = (template: string) => [...new Set([...template.matchAll(/<([A-Z][A-Za-z]+)/g)].map((match) => match[1]))]

describe('Each part’s usage', () => {
  it('is there for every part an app can import', () => {
    expect(PARTS.filter(({ docs }) => !docs.usage).map(({ name }) => name)).toEqual([])
  })

  it('is there for every entry in the playground, for what its page is about first', () => {
    expect(ENTRIES.filter((entry) => !docsFor(entry.api[0]).usage).map((entry) => entry.id)).toEqual([])
  })

  it.each(USAGES)('$name’s compiles, importing only what pegboard and Vue export, and every part it draws', ({ name, usage }) => {
    const { descriptor, errors } = parse(usage, { filename: `${name}Usage.vue` })
    expect(errors).toEqual([])
    expect(descriptor.scriptSetup?.lang).toBe('ts')
    const script = compileScript(descriptor, { id: name })
    const template = compileTemplate({ source: descriptor.template!.content, filename: `${name}Usage.vue`, id: name })
    expect(template.errors).toEqual([])

    const imports = importsOf(script.content)
    const sources = new Set(imports.map((each) => each.from))
    expect([...sources].filter((from) => from !== 'vue' && !ENTRY_POINTS[from])).toEqual([])
    const missing = imports.filter((each) => !each.typeOnly && each.from !== 'vue' && !(each.name in ENTRY_POINTS[each.from]))
    expect(missing).toEqual([])
    const imported = new Set(imports.map((each) => each.name))
    expect(componentTags(descriptor.template!.content).filter((tag) => !imported.has(tag))).toEqual([])
  })

  it('type-checks, each one as an app’s own file', () => {
    const require = createRequire(`${import.meta.dirname}/`)
    const folder = mkdtempSync(join(tmpdir(), 'pegboard-usage-'))
    symlinkSync(dirname(dirname(require.resolve('vue/package.json'))), join(folder, 'node_modules'))
    for (const { name, usage } of USAGES) writeFileSync(join(folder, `${name}Usage.vue`), usage)
    // One that's wrong on purpose, so a checker that read nothing can't pass.
    writeFileSync(join(folder, 'WrongUsage.vue'), WRONG_USAGE)
    const tsconfig = {
      extends: resolve(import.meta.dirname, '../../tsconfig.json'),
      compilerOptions: { noUnusedLocals: true },
      include: ['*.vue', resolve(import.meta.dirname, '../../src/types/style.d.ts')],
    }
    writeFileSync(join(folder, 'tsconfig.json'), JSON.stringify(tsconfig))
    const run = spawnSync(
      process.execPath,
      [require.resolve('vue-tsc/bin/vue-tsc.js'), '--noEmit', '--pretty', 'false', '-p', join(folder, 'tsconfig.json')],
      {
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
      },
    )
    rmSync(folder, { recursive: true, force: true })
    const output = [run.error?.message, run.signal && `vue-tsc was stopped by ${run.signal}`, run.stdout, run.stderr].filter(Boolean).join('\n')
    const problems = output.split('\n').filter((line) => line.includes('Usage.vue('))
    const isWrong = (line: string) => /(^|\/)WrongUsage\.vue\(/.test(line)
    expect(
      problems.filter((line) => !isWrong(line)),
      output,
    ).toEqual([])
    expect(problems.some(isWrong), `vue-tsc didn't find WrongUsage.vue's mistake, so it checked nothing:\n${output}`).toBe(true)
  }, 600_000)
})
