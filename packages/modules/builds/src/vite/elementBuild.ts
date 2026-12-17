import vue from '@vitejs/plugin-vue'
import type { Alias, InlineConfig, Plugin } from 'vite'

const ELEMENT_ENTRY = 'virtual:curlytail-element'
// The app's build reads it from the package the app installs, which carries this module.
const INSTALL_ELEMENT = '@curlytail/studio/element'

// The app's element module, Curlytail's stylesheet and the install's elements, as one module whose `define(install)` defines them.
function elementEntry(module: string): Plugin {
  const source = [
    `import app from ${JSON.stringify(module)}`,
    `import '@curlytail/core/style.css'`,
    `import { defineInstallElement } from ${JSON.stringify(INSTALL_ELEMENT)}`,
    'export const define = (install) => defineInstallElement(app, install)',
  ].join('\n')
  return {
    name: 'curlytail:element-entry',
    // A library build's entry comes as a path from the app's folder: `<root>/virtual:curlytail-element`.
    resolveId: (id) => (id.endsWith(ELEMENT_ENTRY) ? `\0${ELEMENT_ENTRY}` : undefined),
    load: (id) => (id === `\0${ELEMENT_ENTRY}` ? source : undefined),
  }
}

// `element/build.js` and `build.css`: Vue and Curlytail are in it, as the page around it may have neither.
export function elementConfig({ root, module, alias, outDir }: { root: string; module: string; alias: Alias[]; outDir: string }): InlineConfig {
  return {
    configFile: false,
    root,
    mode: 'production',
    logLevel: 'warn',
    publicDir: false,
    plugins: [vue(), elementEntry(module)],
    resolve: { alias },
    define: { 'process.env.NODE_ENV': JSON.stringify('production') },
    build: {
      outDir,
      emptyOutDir: true,
      cssCodeSplit: false,
      lib: { entry: ELEMENT_ENTRY, formats: ['es'], fileName: () => 'build.js', cssFileName: 'build' },
      rollupOptions: { cwd: root, output: { chunkFileNames: 'chunks/[name]-[hash].js' } },
    },
  }
}
