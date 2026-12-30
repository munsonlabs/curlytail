import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import base from '@munsonlabs/shipkit/vite/vue.config'
import { playwright } from 'vite-plus/test/browser-playwright'

const { pack: basePack = {}, test: baseTest, ...baseConfig } = base as any

const source = (path: string) => fileURLToPath(new URL(path, import.meta.url))

// Every package the browser specs, the parts and the demos import. On a cold cache Vite's first look at the specs can
// miss some (it missed `vue` and `reka-ui`), find them as a spec loads, and reload the page part way through a run.
const PREBUNDLED = [
  '@atlaskit/pragmatic-drag-and-drop/combine',
  '@atlaskit/pragmatic-drag-and-drop/element/adapter',
  '@atlaskit/pragmatic-drag-and-drop-auto-scroll/element',
  '@codemirror/commands',
  '@codemirror/lang-json',
  '@codemirror/language',
  '@codemirror/lint',
  '@codemirror/state',
  '@codemirror/view',
  '@lezer/highlight',
  '@munsonlabs/sigil',
  '@vueuse/core',
  'axe-core',
  'fuse.js',
  'marked',
  'reka-ui',
  'shiki',
  'vaul-vue',
  'vite-plus/test',
  'vite-plus/test/browser',
  'vue',
]

/**
 * A part's stylesheet beside it (`<style scoped src="./BaseButton.css">`), packed as its block would be. The Vue plugin
 * asks for it as `./BaseButton.css?vue&type=style…`, which the pack would neither find from the part's folder nor pass
 * through its CSS (it leaves a `.css` with a query alone), so it's asked for as the part's own style block instead, and
 * read from the sheet.
 */
function partStyles() {
  const sheets = new Map<string, string>()
  return {
    name: 'pegboard:part-styles',
    enforce: 'pre' as const,
    resolveId(source: string, importer?: string) {
      if (!importer || !source.startsWith('.') || !source.includes('?vue&type=style')) return null
      const [path, query] = source.split('?')
      const part = importer.replace(/\?.*$/, '')
      const id = `${part}?${query.replace(/&src=[^&]*/, '')}`
      sheets.set(id, resolve(dirname(part), path))
      return id
    },
    load(this: { addWatchFile: (file: string) => void }, id: string) {
      const sheet = sheets.get(id)
      if (!sheet) return null
      this.addWatchFile(sheet)
      return readFileSync(sheet, 'utf8')
    },
  }
}

/**
 * How `toMatchScreenshot` compares a demo with its baseline in `test/screenshots/` (one per browser and system, since
 * each draws text its own way), and where a mismatch's picture goes: `test-results/`, which git ignores.
 */
const screenshots = {
  comparatorName: 'pixelmatch' as const,
  comparatorOptions: { threshold: 0.03, allowedMismatchedPixelRatio: 0.001 },
  screenshotOptions: { animations: 'disabled' as const, caret: 'hide' as const },
  resolveScreenshotPath: ({ root, arg, browserName, platform, ext }: ScreenshotPath) =>
    `${root}/test/screenshots/${arg}-${browserName}-${platform}${ext}`,
  resolveDiffPath: ({ root, arg, browserName, platform, ext }: ScreenshotPath) =>
    `${root}/test-results/screenshots/${arg}-${browserName}-${platform}${ext}`,
}

interface ScreenshotPath {
  root: string
  arg: string
  browserName: string
  platform: string
  ext: string
}

// Its specs find a part by a piece of its name, as Vitest 4 did; Vitest 5 matches the whole name unless told otherwise.
const locators = { exact: false }

/** Lets go of the mouse, in case a test before cut a press short. */
const releaseMouse = ({ page }: { page: { mouse: { up: () => Promise<void> } } }) => page.mouse.up()

const SCREENSHOT_SPEC = 'test/browser/screenshots.spec.ts'

// The screenshots run only when asked for (`npm run test:shots`): a copy without their baselines, or a machine that
// draws text its own way, would fail every one.
const WITH_SCREENSHOTS = process.env.PEGBOARD_SCREENSHOTS === '1'

/** Shipkit's browser project, every spec in `test/browser/` but the screenshots'. */
function browserSpecs(project: any) {
  return {
    ...project,
    optimizeDeps: { include: PREBUNDLED },
    test: {
      ...project.test,
      exclude: [...(project.test.exclude ?? []), SCREENSHOT_SPEC],
      // A poll that points or types each try waits on the browser, which under load can take longer than the 1s default.
      expect: { poll: { timeout: 5000 } },
      browser: { ...project.test.browser, locators, commands: { releaseMouse } },
    },
  }
}

/**
 * The screenshots' own project, drawn the same on every machine: headless (a shown browser draws text its own way),
 * in a window as big as any page the spec sets (a smaller one draws the page scaled down, a screenshot of it blurred).
 */
function screenshotSpecs(project: any) {
  return {
    ...project,
    optimizeDeps: { include: PREBUNDLED },
    test: {
      ...project.test,
      name: 'screenshots',
      include: [SCREENSHOT_SPEC],
      browser: {
        ...project.test.browser,
        headless: true,
        instances: project.test.browser.instances.map((instance: any) => ({
          ...instance,
          provider: playwright({ contextOptions: { viewport: { width: 1280, height: 3000 } } }),
        })),
        locators,
        commands: { releaseMouse },
        expect: { toMatchScreenshot: screenshots },
      },
    },
  }
}

export default {
  ...baseConfig,
  test: {
    ...baseTest,
    // Shipkit finds `test/browser/` from the working directory: run from the repo's root, there's one project.
    // Only the happy-dom specs run in a VM context: the browser specs time out in one.
    projects: baseTest.projects?.flatMap((project: any) =>
      project.test.name !== 'browser'
        ? [{ ...project, test: { ...project.test, pool: 'vmThreads' } }]
        : WITH_SCREENSHOTS
          ? [screenshotSpecs(project)]
          : [browserSpecs(project)],
    ),
    // The playground's demos, which the accessibility spec mounts, import pegboard by its name: its source, here.
    alias: [
      { find: /^@curlytail\/pegboard$/, replacement: source('./src/index.ts') },
      { find: /^@curlytail\/pegboard\/(drag|docks|tour|devices|tree|json)$/, replacement: `${source('./src/features/')}$1/index.ts` },
    ],
  },
  pack: {
    ...basePack,
    plugins: [partStyles(), ...basePack.plugins],
    entry: {
      index: 'src/index.ts',
      drag: 'src/features/drag/index.ts',
      docks: 'src/features/docks/index.ts',
      tour: 'src/features/tour/index.ts',
      devices: 'src/features/devices/index.ts',
      tree: 'src/features/tree/index.ts',
      json: 'src/features/json/index.ts',
    },
    deps: { ...basePack.deps, neverBundle: ['vue', /^@munsonlabs\//, /^@vueuse\//, /^@atlaskit\//, /^@codemirror\//, /^@lezer\//] },
    // The parts' own styles, imported by the entries that draw them, as their source's are: an app imports only style.css.
    css: { ...basePack.css, fileName: 'parts.css', inject: true },
    // Chunks name what they share in a letter, as before vite-plus 1.12's pack stopped: no declaration file augments a module.
    outputOptions: { ...basePack.outputOptions, minifyInternalExports: true },
  },
}
