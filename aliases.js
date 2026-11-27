import { fileURLToPath } from 'node:url'

/**
 * Curlytail's package names, pointing into a tree laid out as the real repo is (`workspace`, or a milestone's solution,
 * `solutions/m03`): `@tanukit/core` its `packages/core/src/index.js`, `@tanukit/core/editing` its editing entry, and
 * `@tanukit/studio` its studio, and the stories example's kit, `stories-kit` (from milestone 10). The longer names
 * first, so `@tanukit/core/editing` isn't read as `@tanukit/core`.
 */
export function tanukitAliases(tree) {
  const at = (path) => fileURLToPath(new URL(`./${tree}/${path}`, import.meta.url))
  return [
    { find: /^@tanukit\/core\/editing$/, replacement: at('packages/core/src/editing.js') },
    { find: /^@tanukit\/core\/style\.css$/, replacement: at('packages/core/src/theme/styles.css') },
    { find: /^@tanukit\/core$/, replacement: at('packages/core/src/index.js') },
    { find: /^@tanukit\/studio$/, replacement: at('packages/studio/src/index.js') },
    { find: /^stories-kit$/, replacement: at('examples/stories/packages/kit/src/index.js') },
  ]
}
