import { curlytailLibrary } from '../../vite.lib.ts'

const config = curlytailLibrary({ server: 'src/server.ts', client: 'src/client.ts', studio: 'src/studio.ts' })

// Shipkit's two projects, each a plain object, where the package's folder is the one it's run from.
type Project = { test: { name: string } }

// The browser specs import what's published from a folder a static host would serve: written in Node first.
const projects = (config.test.projects as Project[] | undefined)?.map((project) =>
  project.test.name === 'browser' ? { ...project, test: { ...project.test, globalSetup: ['test/browser/servedCopies.ts'] } } : project,
)

export default { ...config, test: { ...config.test, projects } }
