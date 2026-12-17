import base from '@munsonlabs/shipkit/vite/base.config'

// Node's streams and JSON: tested in Node, packed to `dist/` with its declarations.
export default {
  ...base,
  test: { ...base.test, environment: 'node' },
  pack: { dts: true, format: ['es' as const], entry: { index: 'src/index.ts' } },
}
