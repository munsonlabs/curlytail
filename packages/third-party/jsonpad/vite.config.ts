import base from '@munsonlabs/shipkit/vite/vue.config'

// One build's options (shipkit's is never a list of them).
const basePack = Array.isArray(base.pack) ? {} : (base.pack ?? {})

export default {
  ...base,
  pack: {
    ...basePack,
    entry: { index: 'src/index.ts' },
    deps: { ...basePack.deps, neverBundle: ['vue', /^@codemirror\//, /^@lezer\//] },
  },
}
