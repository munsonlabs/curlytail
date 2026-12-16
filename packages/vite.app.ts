import { fileURLToPath } from 'node:url'
import base from '@munsonlabs/shipkit/vite/vue.config'

// From the config's own folder, not the shell's as shipkit's base is: so an app builds the same from anywhere.
export function appFolder(configUrl: string) {
  const inFolder = (path: string) => fileURLToPath(new URL(path, configUrl))
  return {
    root: inFolder('.'),
    base: '/',
    build: {
      ...base.build,
      outDir: inFolder('dist'),
      rollupOptions: { ...base.build?.rollupOptions, cwd: inFolder('.'), input: inFolder('index.html') },
    },
  }
}
