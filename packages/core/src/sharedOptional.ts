// An entry drawing with an optional peer is never loaded by a page that hasn't said it can, so a bundler never looks
// for a peer the app hasn't got. A module of its own, so each such entry adds little more than its own code.
const optionalLoaders = new Map<string, () => Promise<object>>()

export const offerOptional = (id: string, load: () => Promise<object>) => void optionalLoaders.set(id, load)

export const optionalLoader = (id: string) => optionalLoaders.get(id)
