import { curlytailLibrary } from '../../vite.lib.ts'

const config = curlytailLibrary(
  {
    index: 'src/index.ts',
    entry: 'src/entry.ts',
    element: 'src/element/index.ts',
    deploy: 'src/deploy/index.ts',
    node: 'src/node/index.ts',
    server: 'src/server.ts',
    studio: 'src/studio.ts',
    vite: 'src/vite/index.ts',
  },
  { neverBundle: [/^node:/, 'vite', /^@vitejs\//] },
)

// Shipkit's two projects, each a plain object, where the package's folder is the one it's run from.
type Project = { test: { name: string } }

// The browser specs load an install as a site serves it: built in Node first, by `installedSite`.
const projects = (config.test.projects as Project[] | undefined)?.map((project) =>
  project.test.name === 'browser' ? { ...project, test: { ...project.test, globalSetup: ['test/browser/installedSite.ts'] } } : project,
)

export default { ...config, test: { ...config.test, projects } }
