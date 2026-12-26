// @vitest-environment node
import { describe, expect, it, vi } from 'vite-plus/test'
import { strToU8, zipSync } from 'fflate'
import { bundleProblem, unzipExtension, zipExtension } from '@curlytail/sdk/extensions'
import type { BundleFound, ExtensionFiles } from '@curlytail/sdk/extensions'
import { extensionBundle } from '../src/extensions/bundle'

vi.mock('vue', () => {
  throw new Error('The sdk’s extensions entry imported Vue')
})

const bytesOf = (files: Record<string, string | Uint8Array>): ExtensionFiles =>
  Object.fromEntries(Object.entries(files).map(([path, content]) => [path, typeof content === 'string' ? strToU8(content) : content]))
const zipOf = (files: Record<string, string | Uint8Array>) => zipSync(bytesOf(files))
const pathsOf = (found: BundleFound) => Object.keys(found.bundle?.files ?? {}).sort()
const problemOf = (zip: Uint8Array) => unzipExtension(zip).problem

describe("an extension's bundle", () => {
  it("is its build's files, out of the folder they were zipped in, with only what a page loads", () => {
    const found = unzipExtension(
      zipOf({
        'dist/index.js': 'x',
        'dist/assets/chunk.js': 'y',
        'dist/assets/font.woff2': new Uint8Array([1, 2]),
        'dist/notes.txt': 'n',
        'dist/.DS_Store': 'z',
        '__MACOSX/dist/._index.js': 'm',
      }),
    )
    expect(pathsOf(found)).toEqual(['assets/chunk.js', 'assets/font.woff2', 'index.js'])
    expect(found.bundle?.manifest).toEqual({ entry: 'index.js', styles: [] })
    expect(found.bundle?.size).toBe(4)
  })

  it('finds its module and stylesheets as its extension.json says, else its package.json, index.js or its only script, and every stylesheet', () => {
    const manifestOf = (files: Record<string, string>) => extensionBundle(bytesOf(files)).bundle?.manifest
    expect(manifestOf({ 'extension.json': '{"entry":"b.js","styles":["one.css"]}', 'a.js': '', 'b.js': '', 'one.css': '', 'two.css': '' })).toEqual({
      entry: 'b.js',
      styles: ['one.css'],
    })
    expect(manifestOf({ 'package.json': '{"module":"./lib/chart.mjs"}', 'lib/chart.mjs': 'x', 'other.js': 'y' })?.entry).toBe('lib/chart.mjs')
    expect(manifestOf({ 'package.json': '{"exports":{".":{"import":"./c.js"}}}', 'c.js': 'x' })?.entry).toBe('c.js')
    expect(manifestOf({ 'chart.js': 'x', 'b.css': '', 'a/a.css': '' })).toEqual({ entry: 'chart.js', styles: ['a/a.css', 'b.css'] })
  })

  it("says why it can't be one: not a zip, no module, more than one it could be, too big, too many files", () => {
    expect(problemOf(strToU8('<!doctype html>'))).toBe("That isn't a zip: an extension is its build's files, zipped")
    expect(problemOf(zipOf({ 'readme.md': '' }))).toMatch(/no module in it/)
    expect(problemOf(zipOf({ 'a.js': '', 'b.js': '' }))).toMatch(/Which of a.js, b.js is its module/)
    expect(problemOf(zipOf({ 'index.js': new Uint8Array(6 * 1024 * 1024) }))).toMatch(/at most 5 MB/)
    expect(problemOf(zipOf(Object.fromEntries(Array.from({ length: 201 }, (_, at) => [`${at}.css`, '']))))).toBe('An extension has at most 200 files')
  })

  it("is checked again as it's sent to be kept: a missing manifest or module, a file it can't have, or one over the limit", () => {
    const files = bytesOf({ 'index.js': 'x', 'a.css': '' })
    expect(bundleProblem(files, { entry: 'index.js', styles: ['a.css'] })).toBeUndefined()
    expect(bundleProblem(files, undefined)).toBe('Its manifest names no module among its files')
    expect(bundleProblem(files, { entry: 'gone.js', styles: [] })).toBe('Its manifest names no module among its files')
    expect(bundleProblem(files, { entry: 'index.js', styles: ['gone.css'] })).toBe("Its manifest names a stylesheet it hasn't")
    expect(bundleProblem({ ...files, '../x.js': strToU8('') }, { entry: 'index.js', styles: [] })).toBe("../x.js isn't a file an extension can have")
    expect(bundleProblem({ ...files, 'serve.php': strToU8('') }, { entry: 'index.js', styles: [] })).toBe(
      "serve.php isn't a file an extension can have",
    )
    expect(bundleProblem({ 'index.js': new Uint8Array(6 * 1024 * 1024) }, { entry: 'index.js', styles: [] })).toBe(
      'An extension is at most 5 MB unpacked: a few blocks, not an app',
    )
    expect(bundleProblem({}, { entry: 'index.js', styles: [] })).toBe('There are no files in it')
  })

  it('takes only a zip’s bytes, a mistake in the code that calls it', () => {
    expect(() => unzipExtension('index.js' as unknown as Uint8Array)).toThrow("[curlytail] unzipExtension takes a zip's bytes")
  })
})

describe('a bundle made on a page', () => {
  it('zips to the same files it unzips to, text or bytes', () => {
    const files = { 'index.js': 'export default {}', 'a.css': new Uint8Array([46]), 'assets/mark.svg': '<svg/>' }
    const found = unzipExtension(zipExtension(files))
    expect(found.bundle?.files).toEqual(bytesOf(files))
    expect(found.bundle?.manifest).toEqual({ entry: 'index.js', styles: ['a.css'] })
  })
})
