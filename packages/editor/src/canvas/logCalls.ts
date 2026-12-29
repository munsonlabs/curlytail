type Callable = (...args: unknown[]) => unknown

const holdsFunctions = (value: unknown): value is object =>
  !!value && Object.getPrototypeOf(value) === Object.prototype && Object.values(value).some((each) => typeof each === 'function')

export function logCalls<Target extends object>(target: Target, onCall: (name: string, args: unknown[]) => void, path = ''): Target {
  const made = new Map<string, unknown>()
  return new Proxy(target, {
    get(object, key) {
      const value: unknown = Reflect.get(object, key)
      if (typeof key !== 'string') return value
      const name = path ? `${path}.${key}` : key
      if (typeof value !== 'function' && !holdsFunctions(value)) return value
      // A logged call answers nothing: the app isn't there to answer it.
      const logged: Callable = (...args) => {
        onCall(name, args)
      }
      if (!made.has(name)) made.set(name, typeof value === 'function' ? logged : logCalls(value, onCall, name))
      return made.get(name)
    },
  })
}
