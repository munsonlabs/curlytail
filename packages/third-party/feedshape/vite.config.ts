import base from '@munsonlabs/shipkit/vite/base.config'

// Plain functions over JSON: tested in Node, packed to `dist/` with their declarations.
export default {
  ...base,
  test: { ...base.test, environment: 'node' },
  pack: { dts: true, format: ['es' as const], entry: { index: 'src/index.ts' } },
}
