import base from '@munsonlabs/shipkit/vite/base.config'

// Node code, and a client, a stream and an asking entry that need none: each built to `dist/` with its declarations. The tests run in Node.
export default {
  ...base,
  test: { ...base.test, environment: 'node' },
  pack: {
    dts: true,
    format: ['es' as const],
    entry: { index: 'src/index.ts', client: 'src/client.ts', stream: 'src/stream.ts', asking: 'src/asking.ts' },
  },
}
