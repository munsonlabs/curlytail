import base from '@munsonlabs/shipkit/vite/base.config'

// Web standards only (fetch, Web Crypto), so it runs on any host: its tests run in Node, which has them.
export default {
  ...base,
  test: { ...base.test, environment: 'node' },
  pack: { dts: true, format: ['es' as const], entry: { index: 'src/index.ts', standin: 'src/standin.ts' } },
}
