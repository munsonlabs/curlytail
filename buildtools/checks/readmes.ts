#!/usr/bin/env node
// A README's table row says what something is in one plain line. `node buildtools/checks/readmes.ts [folder or file…]`
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { report } from '../script.ts'

const LONGEST_CELL = 120

const FENCE = /^\s*(?:```|~~~)/
const SEPARATOR_ROW = /^\s*\|[\s:|-]+\|\s*$/

// What a reader sees of a cell: a link or a picture is its text, not its address.
function readableText(cell: string): string {
  return cell
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .trim()
}

function cellsOf(row: string): string[] {
  return row
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map(readableText)
}

const pathspecFor = (path: string) => (path.endsWith('.md') ? path : `${path}/**README.md`)

function readmes(paths: string[]): string[] {
  const files = execFileSync('git', ['ls-files', '--', ...paths.map(pathspecFor)], { encoding: 'utf8' })
  return files.split('\n').filter((file) => file && existsSync(file))
}

function problemsIn(file: string): string[] {
  const problems: string[] = []
  let inCode = false
  readFileSync(file, 'utf8')
    .split('\n')
    .forEach((line, index) => {
      if (FENCE.test(line)) inCode = !inCode
      if (inCode || !line.trimStart().startsWith('|') || SEPARATOR_ROW.test(line)) return
      const longest = Math.max(...cellsOf(line).map((cell) => [...cell].length))
      if (longest > LONGEST_CELL) problems.push(`${file}:${index + 1}: a cell of ${longest} characters`)
    })
  return problems
}

const paths = process.argv.slice(2)

report(readmes(paths.length > 0 ? paths : ['.']).flatMap(problemsIn), {
  failed: `A README table cell is over ${LONGEST_CELL} characters: say what it is in a line, and how it behaves below the table`,
  passed: `Every README table cell is within ${LONGEST_CELL} characters.`,
})
