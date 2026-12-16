import './theme/styles.css'

/**
 * What an app needs: make a kit, theme it, load a library and draw its widgets. What an editor needs on top is
 * `@curlytail/core/editing`.
 */
export { default as Widget } from './render/Widget.vue'
export { builtinBlocks } from './blocks/builtin/index.js'
export { createKit } from './kit/createKit.js'
export { defineSource } from './kit/defineSource.js'
export { provideKit } from './kit/provide.js'
export { defineTheme, lightTheme, darkTheme, tokens } from './theme/tokens.js'
export { createLibraryLoader } from './library/loader.js'
export { LibraryError } from './library/format.js'
