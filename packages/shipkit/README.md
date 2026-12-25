# @munsonlabs/shipkit

The repo's Vite and TypeScript configs: each Vue package and app built, tested and linted one way, and each workspace
package read from its source, so nothing is built first. It's TypeScript Node runs as it is, with no build of its own.

| Entry               | What it is                                                                                         |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| `./vite/vue.config` | `vueConfig(import.meta.url)`: a Vue package's or app's whole config, its folder its config's       |
| `./vite/shared`     | Its parts on their own, and reading the workspace from source: `sourceResolve`, `importFromSource` |
| `./tsconfig/lib`    | The TypeScript settings every package extends, `workspace-source` among its conditions             |

| Folder          | What it holds                                                                               |
| --------------- | ------------------------------------------------------------------------------------------- |
| `src/vite/`     | `vue.config.ts`, and the settings it's made of: `shared/` any package's, `vue/` a Vue one's |
| `src/utils/`    | A config's folder, its package.json, its library entries and the version from git           |
| `src/tsconfig/` | `base.json`, and `lib.json` over it                                                         |

## Changing it

- **Reading from source.** Each workspace package names its source file under the `workspace-source` export condition.
  Vite resolves it first (`sourceResolve`), and so does TypeScript (`tsconfig/base.json`'s `customConditions`). Never
  plain `source`: packages on npm publish one of their own, some pointing at files they don't ship.
- **A config's own imports** are Node's, which reads no TypeScript of another package's: `importFromSource` reads one
  through Vite's runner, the workspace's packages kept from Node.
- **Vitest** adds Node's conditions to every test and runs a global setup with conditions of its own, which
  `sourceResolve` gives the source condition too. A package whose entry has a half for each side lists `browser` before
  `node` (and after `worker`, which a Worker's bundler sets beside `browser`), so a test drawing a page reads its page
  half.
- It was `@munsonlabs/shipkit` on npm; this copy is Curlytail's own, `private`, and wears no mark of Curlytail's.
