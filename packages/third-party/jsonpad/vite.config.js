import base from '@munsonlabs/shipkit/vite/vue.config'

// One build's options (shipkit's is never a list of them).
const basePack = Array.isArray(base.pack) ? {} : (base.pack ?? {})

export default {
  ...base,
  pack: { ...basePack, dts: false, entry: { index: 'src/index.js' }, deps: { neverBundle: ['vue', /^@codemirror\//, /^@lezer\//] } },
}
