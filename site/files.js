/**
 * The code the site shows: each milestone's solution, as text, and the prototype's real files when its repo is beside this
 * one (`../curlytail-prototype`). Without it, a real file is a link to GitHub instead.
 */
const solutions = import.meta.glob('../solutions/**/*.{js,ts,vue,css,json,html}', { query: '?raw', import: 'default', eager: true })
const real = import.meta.glob(
  [
    '../../curlytail-prototype/packages/core/src/**/*.{js,vue,css}',
    '../../curlytail-prototype/packages/studio/src/**/*.{js,vue,css}',
    '../../curlytail-prototype/packages/server/src/**/*.js',
    '../../curlytail-prototype/packages/sdk/src/**/*.js',
    '../../curlytail-prototype/packages/modules/ai/src/**/*.{js,vue}',
    '../../curlytail-prototype/packages/modules/app-builds/src/**/*.{js,vue}',
    '../../curlytail-prototype/packages/modules/extensions/src/**/*.{js,vue}',
    '../../curlytail-prototype/packages/modules/inspector/src/**/*.{js,vue}',
    '../../curlytail-prototype/packages/modules/releases/src/**/*.{js,vue}',
    '../../curlytail-prototype/packages/workspace/src/**/*.{js,vue}',
  ],
  {
    query: '?raw',
    import: 'default',
  },
)

export const REPO = 'https://github.com/munsonlabs/curlytail-prototype/blob/main'

/**
 * Where a solution's file is: `packages/core/src/kit/createKit.ts` is read from its `.js` while the solutions are still
 * JavaScript.
 */
export function solutionPath(milestone, path) {
  const key = (file) => `../solutions/m${String(milestone).padStart(2, '0')}/${file}`
  const asJavaScript = path.replace(/\.ts$/, '.js')
  return solutions[key(path)] !== undefined || solutions[key(asJavaScript)] === undefined ? path : asJavaScript
}

/** A solution's file, `solutionFile(3, 'packages/core/src/kit/createKit.ts')`, as text. */
export function solutionFile(milestone, path) {
  const text = solutions[`../solutions/m${String(milestone).padStart(2, '0')}/${solutionPath(milestone, path)}`]
  if (text === undefined) throw new Error(`No solution file m${milestone}/${path}`)
  return text
}

/** Whether the prototype's repo is beside this one, so its real files can be shown here. */
export const hasRealRepo = Object.keys(real).length > 0

/**
 * A real file, `realFile('kit/createKit.js')` (under `packages/core/src` unless `root` says another, such as
 * `packages/studio/src`, `packages/sdk/src`, `packages/workspace/src` or a module's `src`): a promise of its text, or undefined when the repo isn't here.
 */
export const realFile = (path, root = 'packages/core/src') => real[`../../curlytail-prototype/${root}/${path}`]?.()
