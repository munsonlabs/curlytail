import base from '@munsonlabs/shipkit/vite/base.config'

// Plain JavaScript for Node, published as written: tests and linting only, no build.
export default { ...base, test: { ...base.test, environment: 'node' } }
