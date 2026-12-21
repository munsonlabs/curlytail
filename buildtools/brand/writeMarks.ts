#!/usr/bin/env node
// Every Curlytail package's mark in buildtools/brand/marks/, drawn from its logo: npm run marks.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { done, manifestOf, report, workspaceFolders } from '../script.ts'
import { GLYPHS } from './glyphs.ts'
import { LOGO_FILE, MARKS_FOLDER, drawMarks, logoPaths, markedPackages } from './mark.ts'

const folders = workspaceFolders().map((folder) => ({ folder, name: manifestOf(folder).name }))
const { marks, unglyphed } = drawMarks(markedPackages(folders), GLYPHS, logoPaths(readFileSync(LOGO_FILE, 'utf8')))
report(
  unglyphed.map((name) => `${name}: give it a glyph in buildtools/brand/glyphs.ts`),
  { failed: 'A package has no glyph to draw its mark with', passed: 'Every package has a glyph.' },
)
for (const [file, svg] of marks) writeFileSync(join(MARKS_FOLDER, file), svg)
done(`${marks.size} marks in ${MARKS_FOLDER}/`)
