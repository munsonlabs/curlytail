import base from '@munsonlabs/shipkit/vite/base.config'

// Web standards only (Request, Response, streams), so it runs on any host: its tests run in Node, which has them.
export default {
  ...base,
  test: { ...base.test, environment: 'node' },
  pack: { dts: true, format: ['es' as const], entry: { index: 'src/index.ts' } },
}
