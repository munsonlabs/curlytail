#!/usr/bin/env node
// Core's built stylesheet holds every token's default and the first rule of each component's own CSS, the optional
// blocks' too. Run after a build.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { report, stop } from '../script.ts'

const CORE_STYLESHEET = 'packages/core/dist/style.css'
const CORE_SOURCE = 'packages/core/src'

if (!existsSync(CORE_STYLESHEET)) stop('Core isn’t built: run npm run build first.')

const stylesheet = readFileSync(CORE_STYLESHEET, 'utf8')
const tokenDefaults = [...readFileSync(join(CORE_SOURCE, 'theme/styles.css'), 'utf8').matchAll(/(--w-[a-z0-9-]+):/g)].map(([, name]) => `${name}:`)
const blockClasses = readdirSync(CORE_SOURCE, { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.vue'))
  .flatMap((file) => /<style>\s*(\.[\w-]+)/.exec(readFileSync(join(CORE_SOURCE, file), 'utf8'))?.[1] ?? [])
const missing = [...tokenDefaults, ...blockClasses].filter((wanted) => !stylesheet.includes(wanted))

report(
  missing.map((wanted) => `style.css hasn't ${wanted}: every token's default and every block's CSS is in it`),
  { failed: 'Core’s stylesheet is missing some of its CSS', passed: 'Core’s stylesheet holds every token’s default and every block’s CSS.' },
)
