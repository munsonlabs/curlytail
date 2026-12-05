import { fileURLToPath } from 'node:url'

/**
 * Curlytail's package names, pointing into a tree laid out as the real repo is (`workspace`, or a milestone's solution,
 * `solutions/m03`): `@curlytail/core` its `packages/core/src/index.js`, `@curlytail/core/editing` its editing entry, and
 * `@curlytail/studio` its studio, and the stories example's kit, `stories-kit` (from milestone 10). The longer names
 * first, so `@curlytail/core/editing` isn't read as `@curlytail/core`.
 */
export function curlytailAliases(tree) {
  const at = (path) => fileURLToPath(new URL(`./${tree}/${path}`, import.meta.url))
  return [
    { find: /^@curlytail\/core\/editing$/, replacement: at('packages/core/src/editing.js') },
    { find: /^@curlytail\/core\/style\.css$/, replacement: at('packages/core/src/theme/styles.css') },
    { find: /^@curlytail\/core$/, replacement: at('packages/core/src/index.js') },
    { find: /^@curlytail\/studio$/, replacement: at('packages/studio/src/index.js') },
    { find: /^stories-kit$/, replacement: at('examples/stories/packages/kit/src/index.js') },
  ]
}
