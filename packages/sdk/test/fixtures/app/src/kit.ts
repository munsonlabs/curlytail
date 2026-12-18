import { createKit, defineSource } from '@curlytail/core'
import { iconBlock } from '@curlytail/core/icon'
import Ribbon, { spec } from './Ribbon.vue'

export const kit = createKit({
  id: 'shop',
  sources: [
    defineSource({ id: 'product', fields: { title: { type: 'string' } }, use: (props) => ({ title: (props.item as { title: string }).title }) }),
  ],
  blocks: [{ ...spec, component: Ribbon }, iconBlock],
  icons: { base: 'lucide' },
})

export const samples = [{ title: 'A kettle' }]
