/** What modules provide, by name: one by its name or nothing, and every one offering a function by a name. */
export function createServices() {
  const services = {}
  return {
    service: (name) => services[name],
    servicesWith: (name) => Object.values(services).filter((each) => typeof each?.[name] === 'function'),
    add: (provided = {}) => void Object.assign(services, provided),
  }
}
