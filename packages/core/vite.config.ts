import { curlytailLibrary } from '../vite.lib.ts'

export default curlytailLibrary({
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
