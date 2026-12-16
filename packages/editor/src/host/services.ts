import type { Services } from '../types/host'

export function createServices(): Services {
  const services: Record<string, unknown> = {}
  return {
    service: <Service = unknown>(name: string) => services[name] as Service | undefined,
    servicesWith: <Service = Record<string, unknown>>(name: string) =>
      Object.values(services).filter((each) => typeof (each as Record<string, unknown> | undefined)?.[name] === 'function') as Service[],
    add: (provided = {}) => void Object.assign(services, provided),
  }
}
