import base from '@munsonlabs/shipkit/vite/base.config'

// A Worker's code: its tests run in Node, which has Request and Response, and it's packed to `dist/` with its declarations.
export default {
  ...base,
  test: { ...base.test, environment: 'node' },
  pack: { dts: true, format: ['es' as const], entry: { index: 'src/index.ts' } },
}
