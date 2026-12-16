import type { Block, RegionOptions } from '../../types'
import Region, { spec } from './Region.vue'

export const createRegionBlock = ({ type = spec.type, accepts, max }: RegionOptions = {}): Block => ({
  ...spec,
  type,
  slots: { default: { ...(accepts && { accepts }), ...(max !== undefined && { max }) } },
  component: Region,
})
