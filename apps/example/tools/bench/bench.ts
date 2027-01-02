import { spawnSync } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import vue from '@vitejs/plugin-vue'
import { chromium } from 'playwright'
import { WORKSPACE_SOURCE } from '@munsonlabs/shipkit/vite/shared'
import { runnerImport } from 'vite'
import { median } from './measures.ts'
import { startSite } from './site.ts'
import type { Network } from './visit.ts'
import { aReader } from './visit.ts'
import { waterfall } from './waterfall.ts'

// Lighthouse's phone: Slow 4G and a CPU four times slower than this machine's. `fast` is a good connection on a laptop.
const NETWORKS: Record<string, Network> = {
  slow: { latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8, cpu: 4 },
  fast: { latency: 40, downloadThroughput: (10 * 1024 * 1024) / 8, uploadThroughput: (5 * 1024 * 1024) / 8, cpu: 1 },
}

const ROWS: [key: string, label: string, digits: number][] = [
  ['cold.firstWidget', 'First visit: first widget (ms)', 0],
  ['cold.firstScreen', 'First visit: first screen drawn (ms)', 0],
  ['cold.lcp', 'First visit: largest paint (ms)', 0],
  ['cold.shift', 'First visit: layout shift', 3],
  ['cold.inARow', 'First visit: requests in a row', 0],
  ['cold.requests', 'First visit: requests', 0],
  ['cold.kilobytes', 'First visit: kB', 0],
  ['cold.checker', 'First visit: checker loaded', 0],
  ['warm.firstWidget', 'Next visit: first widget (ms)', 0],
  ['warm.firstScreen', 'Next visit: first screen drawn (ms)', 0],
  ['warm.shift', 'Next visit: layout shift', 3],
  ['warm.inARow', 'Next visit: requests in a row', 0],
  ['scroll.shift', 'Scrolling: layout shift', 3],
  ['scroll.skeletonMs', "Scrolling: a widget's skeleton on screen (ms)", 0],
  ['scroll.busyMs', 'Scrolling: more stories coming on screen (ms)', 0],
]

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url))

const { values } = parseArgs({
  options: {
    runs: { type: 'string', default: '5' },
    network: { type: 'string', default: 'slow' },
    save: { type: 'string' },
    against: { type: 'string' },
    'no-build': { type: 'boolean', default: false },
    waterfall: { type: 'boolean', default: false },
  },
})
const network = NETWORKS[values.network]
if (!network) throw new Error(`[curlytail] --network is ${Object.keys(NETWORKS).join(' or ')}, not ${values.network}.`)

if (!values['no-build']) {
  const built = spawnSync('npx', ['vp', 'build'], { cwd: here('../../app'), encoding: 'utf8' })
  if (built.status !== 0) throw new Error(`[curlytail] The example app didn't build:\n${built.stdout}${built.stderr}`)
}

// Publishing reads none of a block's styles, and Vite's CSS doesn't run where a module is imported this way.
const NO_STYLE = '\0bench-no-style'
const withoutStyles = {
  name: 'bench-without-styles',
  enforce: 'pre' as const,
  resolveId: (id: string) => (/[?&]type=style\b|\.css$/.test(id) ? NO_STYLE : undefined),
  load: (id: string) => (id === NO_STYLE ? 'export default ""' : undefined),
}

// The studio imports the kit, whose blocks are Vue files, so it's read through Vite, from source.
const { module } = await runnerImport<typeof import('./studio.ts')>(here('./studio.ts'), {
  configFile: false,
  logLevel: 'silent',
  plugins: [withoutStyles, vue()],
  // The runner resolves in an environment of its own, which reads none of a config's top-level conditions.
  environments: { inline: { resolve: { conditions: [WORKSPACE_SOURCE, 'node', 'import'] } } },
})
const studio = await module.startStudio()
const site = await startSite(here('../../app/dist'), studio.address)
// Every other address unreachable, so nothing leaves the machine and nothing outside it slows a run.
const browser = await chromium.launch({ args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] })

const runs: Record<string, number>[] = []
try {
  for (let run = 0; run < Number(values.runs); run++) {
    const { found, waterfall: visits } = await aReader(browser, site.address, network)
    if (values.waterfall && run === 0)
      console.log(`${waterfall('First visit', visits.cold, site.address)}\n${waterfall('Next visit', visits.warm, site.address)}\n`)
    runs.push(
      Object.fromEntries(Object.entries(found).flatMap(([part, found]) => Object.entries(found).map(([key, value]) => [`${part}.${key}`, value]))),
    )
    process.stdout.write('.')
  }
} finally {
  await browser.close()
  await site.close()
  await studio.close()
}

const medians = Object.fromEntries(ROWS.map(([key]) => [key, median(runs.map((run) => run[key]!))]))
const against: Record<string, number> | undefined = values.against
  ? JSON.parse(await readFile(here(`results/${values.against}.json`), 'utf8')).medians
  : undefined

const shown = (value: number | undefined, digits: number) => (value === undefined ? '' : value.toFixed(digits))
console.log(`\n\n${values.runs} runs on ${values.network}, the median of each${against ? `, against ${values.against}` : ''}\n`)
console.table(
  Object.fromEntries(
    ROWS.map(([key, label, digits]) => [
      label,
      { now: shown(medians[key], digits), ...(against && { [values.against!]: shown(against[key], digits) }) },
    ]),
  ),
)

if (values.save) {
  await mkdir(here('results'), { recursive: true })
  await writeFile(here(`results/${values.save}.json`), `${JSON.stringify({ network: values.network, medians, runs }, null, 2)}\n`)
  console.log(`Saved as bench/results/${values.save}.json`)
}
