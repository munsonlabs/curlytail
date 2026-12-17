import { curlytailLibrary } from '../vite.lib.ts'

export default curlytailLibrary({
  index: 'src/index.ts',
  editing: 'src/editing.ts',
  layout: 'src/layout.ts',
  icon: 'src/blocks/icon/index.ts',
  extensions: 'src/extensions/index.ts',
  shared: 'src/shared.ts',
})
