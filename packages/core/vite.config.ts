import { curlytailLibrary } from '../vite.lib.ts'

const config = curlytailLibrary({
  index: 'src/index.ts',
  editing: 'src/editing.ts',
  definitions: 'src/definitions.ts',
  layout: 'src/layout.ts',
  icon: 'src/blocks/icon/index.ts',
  extensions: 'src/extensions/index.ts',
  video: 'src/blocks/video/index.ts',
  embeds: 'src/blocks/embeds/index.ts',
  forms: 'src/blocks/forms/index.ts',
  carousel: 'src/blocks/carousel/index.ts',
  starter: 'src/starter/index.ts',
  element: 'src/element/index.ts',
  shared: 'src/shared.ts',
})

// Only the happy-dom specs run in a VM context: the browser specs time out in one.
const unitInAVm = (project: any) => (project.test.name === 'unit' ? { ...project, test: { ...project.test, pool: 'vmThreads' } } : project)

export default { ...config, test: { ...config.test, projects: config.test.projects?.map(unitInAVm) } }
