import type { Component } from 'vue'
import type { RouteGroup } from '@curlytail/sdk/api'
import type { StudioPlugin } from './index'

export type Loader = () => Promise<Component | { default: Component }>

export interface PageEntry {
  label: string
  icon: string
  order?: number
  count?: (host: Host, library: string) => number
  shows?: (host: Host, library: string) => boolean
}

export interface ModulePage {
  path: string
  name: string
  component: Loader
  tab?: PageEntry
  menu?: PageEntry
  fills?: 'widget' | 'layout'
}

export interface PluginContext extends Host {
  library: string
}

export interface StudioModule {
  name: string
  pages?: ModulePage[]
  settings?: Loader
  parts?: Record<string, Loader>
  routes?: RouteGroup[]
  provides?: (host: Host) => Record<string, unknown>
  setup?: (host: Host) => void
  plugin?: (context: PluginContext) => StudioPlugin | undefined
}

export interface Services {
  service<Service = unknown>(name: string): Service | undefined
  servicesWith<Service = Record<string, unknown>>(name: string): Service[]
  add(provided?: Record<string, unknown>): void
}

export interface Host {
  modules: readonly StudioModule[]
  service: Services['service']
  servicesWith: Services['servicesWith']
  partsAt(place: string): Component[]
}
