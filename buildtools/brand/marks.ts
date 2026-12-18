#!/usr/bin/env node
// Every Curlytail package's mark, in docs/public/brand/marks/, drawn from Curlytail's logo. Run it after adding a package
// or changing a glyph (glyphs.ts): node buildtools/brand/marks.ts
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { done, report, workspaceFolders } from '../script.ts'
import { GLYPHS } from './glyphs.ts'
import { LOGO_FILE, MARKS_FOLDER, drawMarks, logoPaths, markedPackages } from './mark.ts'

const folders = workspaceFolders().map((folder) => ({ folder, name: JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8')).name as string }))
const { marks, unglyphed } = drawMarks(markedPackages(folders), GLYPHS, logoPaths(readFileSync(LOGO_FILE, 'utf8')))
report(
  unglyphed.map((name) => `${name}: give it a glyph in buildtools/brand/glyphs.ts`),
  { failed: 'A package has no glyph to draw its mark with', passed: 'Every package has a glyph.' },
)
for (const [file, svg] of marks) writeFileSync(join(MARKS_FOLDER, file), svg)
done(`${marks.size} marks in ${MARKS_FOLDER}/`)
