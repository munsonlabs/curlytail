import { fileURLToPath } from 'node:url'
import { packagesFromSource, sourceAliasesIn } from '../../packages/vite.source.ts'

// Every package the example's configs and tests read from source: the repo's, and its own (`example-kit`, `example-bridge`).
export const exampleAliases = [...packagesFromSource, ...sourceAliasesIn(fileURLToPath(new URL('./packages/', import.meta.url)))]
