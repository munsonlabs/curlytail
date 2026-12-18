import { fileURLToPath } from 'node:url'
import config from './vite.config.ts'

// As an app's curlytail() plugin names its studio entry.
const namingItsEntry = { name: 'names-its-entry', api: { studioEntry: () => fileURLToPath(new URL('./src/studio.ts', import.meta.url)) } }

export default { ...config, plugins: [...config.plugins, namingItsEntry] }
