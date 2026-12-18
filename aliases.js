import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

/**
 * A file of a tree laid out as the real repo is, by its path without an extension: its `.ts` when it's there, else its
 * `.js`, so your TypeScript and the JavaScript solutions are read alike.
 */
export function sourceIn(tree, path) {
  const at = (file) => fileURLToPath(new URL(`./${tree}/${file}`, import.meta.url))
  return existsSync(at(`${path}.ts`)) ? at(`${path}.ts`) : at(`${path}.js`)
}

/** Where a tree's studio imports an app's entry: the builds module's, else (before #117) apps/studio's. */
function studioImportEntry(tree) {
  const inModule = sourceIn(tree, 'packages/modules/builds/src/studio/importEntry')
  return existsSync(inModule) ? inModule : sourceIn(tree, 'apps/studio/src/install/importEntry')
}

/**
 * Curlytail's package names, pointing into a tree laid out as the real repo is (`workspace`, or a milestone's solution,
 * `solutions/m03`): `@curlytail/core` its `packages/core/src/index`, `@curlytail/core/editing`,
 * `@curlytail/core/layout` and `@curlytail/core/shared` its other entries, `@curlytail/editor` its editor, `@curlytail/pegboard`, its
 * `style.css` and its `docks`, the UI kit it may be drawn with, `@munsonlabs/jsonpad`, the JSON editor it may use, `@curlytail/server`
 * the studio's server (from milestone 13) and `@curlytail/server/node`, it in Node (from 14), and on Cloudflare (the workspace's), `@curlytail/sdk`'s entries,
 * what the server and its client share and the client itself (from 15), `@curlytail/builds` and its entries, the app's
 * install once it's a module, `@curlytail/editor/host`, what a module adds to a studio, `@curlytail/studio`, the studio
 * as an app, and the notes module's two parts, `@curlytail/notes/studio` and `/server` (from 16), the inspector's model,
 * `@curlytail/inspector` (from 17), core's optional and server entries (from 18), the releases module's entries, the
 * builds module's others, the extensions and webviews modules', and what their server parts fetch and cache with,
 * `@munsonlabs/lastgood` and `@munsonlabs/sitereader/hosts` (from 19), the AI module's entries, the SDK's checks, what
 * the AI asks with, `@munsonlabs/ghostwriter/asking`, `@munsonlabs/feedshape` and `@munsonlabs/sitereader/names`, an
 * agent's tools, `@munsonlabs/mcpline`, and an app loaded in Node, `@curlytail/builds/node` (from 20), a built site's
 * folder answered as fetch answers, `@munsonlabs/sitefolder`, which the studio served whole reads its pages with (from
 * 21), and the stories
 * example's kit, `stories-kit` (from milestone 10). The longer
 * names first, so `@curlytail/core/editing` isn't read as `@curlytail/core`.
 */
export function curlytailAliases(tree) {
  const at = (path) => fileURLToPath(new URL(`./${tree}/${path}`, import.meta.url))
  return [
    { find: /^@curlytail\/core\/editing$/, replacement: sourceIn(tree, 'packages/core/src/editing') },
    { find: /^@curlytail\/core\/style\.css$/, replacement: at('packages/core/src/theme/styles.css') },
    { find: /^@curlytail\/core\/shared$/, replacement: sourceIn(tree, 'packages/core/src/shared') },
    { find: /^@curlytail\/core\/layout$/, replacement: sourceIn(tree, 'packages/core/src/layout') },
    { find: /^@curlytail\/core\/definitions$/, replacement: sourceIn(tree, 'packages/core/src/definitions') },
    { find: /^@curlytail\/core\/extensions$/, replacement: sourceIn(tree, 'packages/core/src/extensions/index') },
    { find: /^@curlytail\/core\/element$/, replacement: sourceIn(tree, 'packages/core/src/element/index') },
    { find: /^@curlytail\/core\/embeds$/, replacement: sourceIn(tree, 'packages/core/src/blocks/embeds/index') },
    { find: /^@curlytail\/core\/forms$/, replacement: sourceIn(tree, 'packages/core/src/blocks/forms/index') },
    { find: /^@curlytail\/core\/starter$/, replacement: sourceIn(tree, 'packages/core/src/starter/index') },
    { find: /^@curlytail\/core\/video$/, replacement: sourceIn(tree, 'packages/core/src/blocks/video/index') },
    { find: /^@curlytail\/core\/icon$/, replacement: sourceIn(tree, 'packages/core/src/blocks/icon/index') },
    { find: /^@curlytail\/core$/, replacement: sourceIn(tree, 'packages/core/src/index') },
    { find: /^@curlytail\/editor\/host$/, replacement: sourceIn(tree, 'packages/editor/src/host/index') },
    { find: /^@curlytail\/editor$/, replacement: sourceIn(tree, 'packages/editor/src/index') },
    { find: /^@curlytail\/studio$/, replacement: sourceIn(tree, 'packages/studio/src/index') },
    { find: /^@curlytail\/pegboard\/style\.css$/, replacement: at('packages/pegboard/src/styles/index.css') },
    { find: /^@curlytail\/pegboard\/docks$/, replacement: sourceIn(tree, 'packages/pegboard/src/features/docks/index') },
    { find: /^@curlytail\/pegboard$/, replacement: sourceIn(tree, 'packages/pegboard/src/index') },
    { find: /^@munsonlabs\/jsonpad$/, replacement: sourceIn(tree, 'packages/third-party/jsonpad/src/index') },
    { find: /^@curlytail\/sdk\/api$/, replacement: sourceIn(tree, 'packages/sdk/src/api/index') },
    { find: /^@curlytail\/sdk\/server$/, replacement: sourceIn(tree, 'packages/sdk/src/server/index') },
    { find: /^@curlytail\/sdk\/client$/, replacement: sourceIn(tree, 'packages/sdk/src/client/index') },
    { find: /^@curlytail\/sdk\/checks$/, replacement: sourceIn(tree, 'packages/sdk/src/checks/index') },
    { find: /^@curlytail\/sdk\/login$/, replacement: sourceIn(tree, 'packages/sdk/src/login/index') },
    { find: /^@curlytail\/sdk$/, replacement: sourceIn(tree, 'packages/sdk/src/index') },
    { find: /^@curlytail\/server\/cloudflare$/, replacement: sourceIn(tree, 'packages/server/src/cloudflare/index') },
    { find: /^@curlytail\/server\/node$/, replacement: sourceIn(tree, 'packages/server/src/node/index') },
    { find: /^@curlytail\/server$/, replacement: sourceIn(tree, 'packages/server/src/index') },
    { find: /^@curlytail\/builds\/app$/, replacement: sourceIn(tree, 'packages/modules/builds/src/app') },
    { find: /^@curlytail\/builds\/deploy$/, replacement: sourceIn(tree, 'packages/modules/builds/src/deploy/index') },
    { find: /^@curlytail\/builds\/element$/, replacement: sourceIn(tree, 'packages/modules/builds/src/element/index') },
    { find: /^@curlytail\/builds\/node$/, replacement: sourceIn(tree, 'packages/modules/builds/src/node/index') },
    { find: /^@curlytail\/builds\/server$/, replacement: sourceIn(tree, 'packages/modules/builds/src/server') },
    { find: /^@curlytail\/builds\/studio$/, replacement: sourceIn(tree, 'packages/modules/builds/src/studio') },
    { find: /^@curlytail\/builds\/vite$/, replacement: sourceIn(tree, 'packages/modules/builds/src/vite/index') },
    { find: /^@curlytail\/builds$/, replacement: sourceIn(tree, 'packages/modules/builds/src/index') },
    { find: /^@curlytail\/releases\/server$/, replacement: sourceIn(tree, 'packages/modules/releases/src/server') },
    { find: /^@curlytail\/releases\/client$/, replacement: sourceIn(tree, 'packages/modules/releases/src/client') },
    { find: /^@curlytail\/releases\/channels$/, replacement: sourceIn(tree, 'packages/modules/releases/src/channels/index') },
    { find: /^@curlytail\/releases\/studio$/, replacement: sourceIn(tree, 'packages/modules/releases/src/studio') },
    { find: /^@curlytail\/extensions\/server$/, replacement: sourceIn(tree, 'packages/modules/extensions/src/server') },
    { find: /^@curlytail\/extensions\/client$/, replacement: sourceIn(tree, 'packages/modules/extensions/src/client') },
    { find: /^@curlytail\/extensions\/studio$/, replacement: sourceIn(tree, 'packages/modules/extensions/src/studio') },
    { find: /^@curlytail\/webviews\/studio$/, replacement: sourceIn(tree, 'packages/modules/webviews/src/studio') },
    { find: /^@munsonlabs\/lastgood$/, replacement: sourceIn(tree, 'packages/third-party/lastgood/src/index') },
    { find: /^@munsonlabs\/sitereader\/hosts$/, replacement: sourceIn(tree, 'packages/third-party/sitereader/src/hosts') },
    { find: /^@munsonlabs\/sitereader\/names$/, replacement: sourceIn(tree, 'packages/third-party/sitereader/src/names') },
    { find: /^@munsonlabs\/ghostwriter\/asking$/, replacement: sourceIn(tree, 'packages/third-party/ghostwriter/src/asking') },
    { find: /^@munsonlabs\/feedshape$/, replacement: sourceIn(tree, 'packages/third-party/feedshape/src/index') },
    { find: /^@munsonlabs\/mcpline$/, replacement: sourceIn(tree, 'packages/third-party/mcpline/src/index') },
    { find: /^@munsonlabs\/sitefolder$/, replacement: sourceIn(tree, 'packages/third-party/sitefolder/src/index') },
    { find: /^@curlytail\/ai\/requests$/, replacement: sourceIn(tree, 'packages/modules/ai/src/requests/index') },
    { find: /^@curlytail\/ai\/node$/, replacement: sourceIn(tree, 'packages/modules/ai/src/node/index') },
    { find: /^@curlytail\/ai\/server$/, replacement: sourceIn(tree, 'packages/modules/ai/src/server') },
    { find: /^@curlytail\/ai\/studio$/, replacement: sourceIn(tree, 'packages/modules/ai/src/studio') },
    { find: /^@curlytail\/inspector$/, replacement: sourceIn(tree, 'packages/modules/inspector/src/index') },
    { find: /^@curlytail\/notes\/studio$/, replacement: sourceIn(tree, 'packages/modules/notes/src/studio') },
    { find: /^@curlytail\/notes\/server$/, replacement: sourceIn(tree, 'packages/modules/notes/src/server') },
    { find: /^stories-kit$/, replacement: sourceIn(tree, 'examples/stories/packages/kit/src/index') },
    // The studio's importEntry moved into the builds module (#117); older trees keep it in apps/studio.
    { find: /^#studio\/importEntry$/, replacement: studioImportEntry(tree) },
  ]
}
