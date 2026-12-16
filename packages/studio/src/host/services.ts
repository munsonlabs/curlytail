import type { Services } from '@curlytail/editor/host'

export function createServices(): Services {
  const services: Record<string, unknown> = {}
  return {
    service: <Service = unknown>(name: string) => services[name] as Service | undefined,
    add: (provided = {}) => void Object.assign(services, provided),
  }
}
