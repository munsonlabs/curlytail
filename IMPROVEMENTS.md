# Improvements

What's next for Curlytail, in one list: what's done, what's being done now,
what's known not to work yet, and what's later, each in a sentence. A studio here is run by one team for itself: good
enough to rely on, not yet hardened for strangers.

## Done

- **TypeScript throughout.** Every package is typed as it's ported, its shared types in its `src/types/`, and each is
  checked by its own `tsconfig` in `vp run -r typecheck`.
- **An app builds the same from any folder.** Every app's config is shipkit's `vueConfig(import.meta.url)`, its
  folder, page and `dist/` from the config's own folder rather than the shell's, and the feed's test holds a build from
  the repo's root to the same files as one from its folder (#151, #154).
- **The whole loop in a browser.** One test starts the feed's and the studio's dev servers, loads the kit by the feed's
  address, edits and saves a prop, publishes and sees the feed draw it, in `verify` and in CI (#155).
- **Pictures for the first screen.** An Image's size that fits is measured before it's drawn and followed as it's
  drawn wider, and `<curlytail-widget eager>` says a widget's on the first screen
  too (#164, #165).
- **An install's shared modules, nothing read at build time.** The studio entry's imports of Vue and Curlytail become
  lookups on the page's own copy by the names the bundler wrote, so no module runner stays open and a missing name
  throws only where it's used (#152).
- **Nothing waved through the audit.** `buildtools/checks/audit.ts` lets no advisory through, the docs site's tree
  among the rest (#157).
- **A docs site.** `apps/docs`, live at the docs site: a tab for the guide and each package, the guides, the concepts
  and every entry's API, held to the code by `check:api`, its Markdown drawn by pegboard's docs parts and built as a
  page of HTML for every address (#245, #134 to #137, #246).
- **Each helper inside what uses it.** The edge cache's last good answer and the lean answers are the server's, a
  site's reading, a feed's shape and the own-login agent the AI module's, tools over MCP the AI command's, the JSON
  editor pegboard's (`./json`), and the OIDC tokens and address checks the sdk's (`./oidc`, `./addresses`) (#190,
  #191, #243).
- **The API alone wherever it runs.** As one Worker at the edge, or on Node with `serveApi`, the studio's page static
  files on any host; nothing serves the page, and the deploy has one provider (#242).
- **A branch's preview pruned with what it published.** `prune studio --branch` deletes the folder the branch's
  preview published to before its previews, and never the live bucket (#153).
- **One example that names no real product.** `apps/example`, a made-up news app's bridge, kit, feed and story page,
  plainly named, the agnostic check covering its folder and packages too (#142, #233).
- **Any prop of icons picked as one.** A block's prop of `format: 'icon'`, a kit's own as well as Button's, Icon's and
  IconButton's, gets the icon picker (#168).
- **Brand marks drawn by a script.** Each package, module and app has its mark, drawn from one construction by
  `npm run marks` and held to it by the build tools' tests (#138).
- **A guided tour that waits its turn.** It starts on a first visit only once the person is idle, and never un-picks
  what they picked (#84).
- **A style bound to data, one property at a time.** A node's `bindStyle` is its own field, apart from the props' bindings, so a variant changes or takes away one bound style and leaves the rest,
  and no binding is special (#202).
- **A node's own icon set, picked from the kit's.** An Icon's or IconButton's `library` names one of the kit's icon
  sets, cleaned and pinned as the library's are
  (#169).

## Now

The first public release, each its own step.

1. **Publishing turned on, by a person.** CI publishes to npm only once the repository's `PUBLISH_PACKAGES` and
   `NPM_TOKEN` are set; until then, every public package is previewed on pkg.pr.new (#79).
2. **shipkit's config-folder form released.** Curlytail pins shipkit's pkg.pr.new preview of `vueConfig` and
   `baseConfig`; once shipkit releases it, the pin becomes that version (#154).
3. **The tutorial's later parts.** A chapter for each milestone, in the tutorial's own repository (#145).

## Known gaps

- **One server process per storage, but on R2.** Changes take turns within a process, and across processes only on R2's
  lock, so two Node servers on one S3 bucket or folder can overwrite each other's change.
- **Every login can do everything.** Each person signs in with the studio's OIDC provider, and anyone it lets in can
  do anything: there are no roles yet.
- **`curlytail validate` knows only a file's own components,** so a widget using a component kept in another file fails
  it.

## Dropped

- **Demo mode,** recorded answers to the AI played back, isn't built: nothing needs it now (#132).
- **The quick start,** a whole library from one prompt, isn't built: the ask boxes across the studio do its work (#128).

## Later

### Keeping widgets working as Curlytail and kits change

- **Contract tests from real releases:** released widgets kept as fixtures that core and each kit must still draw.
- **A watched public API:** each public entry's exports written to a file CI compares, so one removed without a major
  changeset fails.
- **1.0:** the public packages at 1.0 with a support policy, once the two above are in.

### Shipping a widget change safely

- **Before and after, as you publish:** each changed widget drawn as it is and as it's live, on the library's samples.
- **Errors from readers:** a widget that fails to draw reported with its library, release and widget, and each
  release's health shown in the studio.
- **A gradual rollout:** a channel giving a new release to a share of readers first.

### Running a studio

- **People with their own logins:** who's asking in place of yes or no, with roles per library declared on every route.
- **Keys that can do less:** a key naming what it may do and for which libraries, an agent's stopping at Preview.
- **Who did what:** an append-only log of every change and deploy.
- **Storage that locks everywhere:** S3's conditional writes and a lock file on disk, once a studio needs more than one
  process.
- **Backups:** `curlytail backup` and `restore`, checked by a manifest of hashes.
- **Knowing when it breaks:** a request id in every answer and log line, a hook for the server's errors, and rate limits.

### Anyone outside the team

- **Starters:** `npm create curlytail` making a studio app or an app shaped as the example is.
- **A hosted MCP server:** `curlytail-ai mcp` over HTTP behind the studio's keys, so an agent connects in one step.
- **Checks in CI:** a GitHub Action running `curlytail validate` on a repository's widgets.

### Inside

- **Services with types:** a map of services in the foundation, so `service('releases')` is typed by its name and a
  change to what it offers fails the typecheck.
- **Any module left out, tested:** the studio and server built with each module removed.
- **A library's fonts on any page:** `<curlytail-widget>` adding its library's `fonts.css` to the page's head once.
