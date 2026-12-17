import base from '@munsonlabs/shipkit/vite/base.config'

// Node code: its tests run in Node, and it's packed to `dist/`, an entry for each export, with its declarations.
export default {
  ...base,
  test: { ...base.test, environment: 'node' },
  pack: { dts: true, format: ['es' as const], entry: { index: 'src/index.ts', names: 'src/names.ts', hosts: 'src/hosts.ts' } },
}
