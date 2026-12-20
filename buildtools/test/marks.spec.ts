import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vite-plus/test'
import { workspaceFolders } from '../script.ts'
import { GLYPHS } from '../brand/glyphs.ts'
import { LOGO_FILE, MARKS_FOLDER, drawMark, drawMarks, logoPaths, markedPackages } from '../brand/mark.ts'

const folders = workspaceFolders().map((folder) => ({ folder, name: JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8')).name as string }))
const packages = markedPackages(folders)
const logo = logoPaths(readFileSync(LOGO_FILE, 'utf8'))
const { marks, unglyphed } = drawMarks(packages, GLYPHS, logo)

describe('the brand marks', () => {
  it('are one for every package, module and app of Curlytail, and none for a third-party package', () => {
    expect(packages.map(({ folder }) => folder)).toEqual(expect.arrayContaining(['packages/core', 'packages/modules/ai', 'apps/ai']))
    expect(packages.some(({ folder }) => folder.startsWith('packages/third-party/') || folder.startsWith('apps/example'))).toBe(false)
    expect(unglyphed).toEqual([])
    expect(Object.keys(GLYPHS).sort()).toEqual(packages.map(({ id }) => id).sort())
  })

  it('are on disk as the script draws them', () => {
    for (const [file, svg] of marks) expect(readFileSync(join(MARKS_FOLDER, file), 'utf8'), file).toBe(svg)
  })

  it('are drawn from Curlytail’s logo, every path of it', () => {
    expect(logo.length).toBeGreaterThan(0)
    for (const d of logo) expect(marks.get('core.svg')).toContain(`<path d="${d}"/>`)
  })

  it('differ only in the glyph cut into the seal and the name they say', () => {
    const blank = (svg: string) => svg.replace(/<g transform="translate\(2 2\)">.*<\/g>/, '').replace(/aria-label="[^"]*"/, '')
    const drawn = [...marks.values()].map(blank)
    expect(new Set(drawn).size).toBe(1)
  })

  it('change only the new one when a package and its glyph are added', () => {
    const added = drawMarks(
      [...packages, { folder: 'packages/modules/notes', id: 'notes' }],
      { ...GLYPHS, notes: { name: 'Notes', line: 'M2 2H6' } },
      logo,
    )
    expect([...added.marks.keys()].filter((file) => added.marks.get(file) !== marks.get(file))).toEqual(['notes.svg'])
    expect(added.marks.get('notes.svg')).toBe(drawMark(logo, { name: 'Notes', line: 'M2 2H6' }))
  })

  it('name a package that has no glyph yet, rather than draw it a mark of nothing', () => {
    const { unglyphed: missing } = drawMarks([{ folder: 'packages/modules/notes', id: 'notes' }], GLYPHS, logo)
    expect(missing).toEqual(['packages/modules/notes (notes)'])
  })

  it('are each shown at the top of its package’s README, saying its name', () => {
    for (const { folder, id } of packages) {
      const readme = readFileSync(join(folder, 'README.md'), 'utf8')
      const shown = `<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/${MARKS_FOLDER}/${id}.svg" width="176" height="176" alt="Curlytail ${GLYPHS[id]!.name}">`
      expect(readme.startsWith(`<div align="center">\n\n${shown}\n`), folder).toBe(true)
    }
  })
})
