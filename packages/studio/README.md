<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/studio.svg" width="176" height="176" alt="Curlytail Studio">

# @curlytail/studio

</div>

The whole studio as an app: its libraries, its settings, and the modules it's given.

## Entries

| Entry | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.`   | `createStudioApp(options)`, the studio as an app: its router, frame and editor page; `createHost(options)`, the studio's context for every page and module part (`useHost()`, `@curlytail/editor/host`); `readStudioConfig()`, its `/studio.json`: its API's address and the provider it signs in with; `signIn(options)`, a person signed in with an OIDC provider first; `StudioAppOptions`, `HostOptions`, `SignInOptions`, `Session` and `StudioConfig` |

## The app

```ts
import '@curlytail/pegboard/style.css'
import { createStudioApp } from '@curlytail/studio'
import notes from './notes/studio'

createStudioApp({ modules: [notes], app: () => import('./app/studio'), server: 'https://studio.example.com' }).mount('#studio')
```

`createStudioApp({ modules, app, server, session, headers, base, history, name, mark, paw, feedUrl, samplesHeaders })` makes the
host (below) and a router: home at `/`, a library's overview at `/libraries/<library>`, the editor at
`/edit/<library>/<widget>` (its first widget for `/edit/<library>`), each module's `pages` at their paths, and home
for any other address. The router names no module's page, and each change of page is a view transition (pegboard's
`transitionPages`): the header's pills, its tabs' highlight and each library's card glide into place while the rest
crossfades. Every page is drawn in pegboard's `BaseApp`:

- While the libraries are read, and for a library's page its app (and its own blocks), the loader, held back a moment
  so a quick load never shows it; the overview's shape under the header for a library's overview; or an editor's shape
  for a page that `fills` the window, its bars at once when it was come to from another page.
- With no app for the open library, each module's `app-missing` part, given `library` and `problem`, or a sentence
  saying so when no module has one.
- A page that `fills` the window (an editor) has it to itself. Any other is under the header: the studio's mark (home)
  and its name, or the open library's switcher (its menu, each module page's `menu`, then every library); the
  library's tabs (pegboard's `PageTabs`), each module page's `tab` at its `order`; and the phone, light or dark and
  the open page's own actions (`AppPage`'s `actions`). Short of room, they fold a step at a time on one row.
- The phone opens the open library's page (`phoneFor(library)`), or the studio's feed with none open, on a phone or a
  tablet, upright or on its side, iOS or Android, turned in 3D or flat, each remembered in this browser; Live, or
  Preview where the library has a release there; any one of its feeds or all of them; on any of the apps it's installed
  in, each app's own page (the one it's edited with first; the one picked remembered in this browser); reloaded, or
  opened in a tab.
- Home has each module's `home-ask` part under its greeting, and lists every library from the server's one summary, each
  a card drawn by its first widget a sample takes, with each module's `library-card` part (given `library` and
  `summary`, what the module said of it), ordered by when it was made or by name, and a card to make another after them;
  **New library** names one, its id made from its name and refused in a sentence when it's taken, and starts it with the
  app's template or from scratch.
- A library's overview draws each draft as a card on a sample it takes, a click opening the editor on it, each module's
  `draft-card` part at its foot (given `library`, `definition` and `drafts` to change, `v-model`) and, on one with no
  sample to draw, its `draft-card-empty` part (given the same), and **New**
  beside Open the studio (the editor's `NewWidgetModal`), saved with its drafts before the editor opens on it; under each
  module's `library-pills` and `library-overview` parts (given `library`, `drafts`, `vars` and `icons`), and before
  them each module's `library-ask` part, given `library` with `drafts` and `vars` to change (`v-model`); **Apply
  template** adds what it hasn't got of its app's template. Back on it, it's drawn as it was left, where it was
  scrolled to, and brought up to date after.
- A library's Theme page edits its look for every widget, its tokens beside its widgets drawn with them, with its
  fonts: its app's own stylesheet, and font files uploaded, each family offered first in font fields and put on the
  text or the headings in a click. Its Samples page reads its feeds again each time the library opens (one that fails
  says why) and keeps pasted samples beside them, or alone; **Use the kit's** forgets them.
- Settings (`/settings`): the studio's branding (its name, the home page's welcome, its accent, recolouring the
  chrome, and its logo and paw), each module's `settings` part (given `name`, to save its part under), the addresses it
  opens what's published at, the libraries deleted in the last 30 days with Restore, and the API page (`/settings/api`),
  every route the server answers, its own and each module's, with the least role it needs and a request to copy. A library's Settings tab is there
  for its publishers where there are roles, with its Sharing, and when a module puts a `library-settings` part on it. A library deleted from its card on home goes with Undo on the
  toast.
- The editor page opens `<CurlytailStudio>` on the library's drafts (the widgets a webview's page draws `kept`), look and icon set (`useDrafts`,
  `useLibraryTheme`, `useLibraryIcons`), its kit in the library's look and its samples, with each module's `plugin`
  and the library's fonts and images as the `fonts` and `images` services; a failed save or someone else's first is
  `SaveProblem`, with Try again.

## Its config

`readStudioConfig()` reads `/studio.json` from the page's own origin, `no-cache`, before the app is made: `{ api, oidc }`,
its API's address and the provider it signs in with (`signIn`'s options), so one build is any studio. With none there
it's the page's own origin and nobody signed in; an `api` or `oidc.issuer` that isn't `https://` (but `localhost` and
`127.0.0.1`), or a file that isn't the shape, is a `[curlytail]` sentence in `{ problem }`, never thrown. Nothing in the
page's own address changes it. It holds no secret.

## Signing in

The studio signs a person in with any provider that speaks OIDC (Logto, WorkOS, Auth0, Keycloak…), the provider a
matter of settings alone, before it reads anything:

```ts
const session = await signIn({ issuer: 'https://auth.example.com', clientId: 'studio', audience: 'https://api.example.com' })
createStudioApp({ modules, server: 'https://api.example.com', session }).mount('#studio')
```

`signIn` (`oidc-client-ts`) runs the code flow with PKCE: with nobody signed in in this tab, the page goes to the
provider, and back to the page it was on once they are; it answers only then. The token is asked for `audience`, the
API, sent as RFC 8707's `resource` (or `audienceParameter`, for a provider that names it otherwise), with `scope`
(`openid email profile offline_access` unless told otherwise), and renewed `renewBefore` (60) seconds before it runs
out with its refresh token. Given the `session`, the host's client sends `Authorization: Bearer` with every request,
a 401 sends the page to sign in again (once, however many were refused), and the header has the person's menu: who's
signed in, and **Sign out**, which signs out at the provider too where it has an end-session endpoint. With no session,
as on this machine (`localOnly`), it signs nobody in and the header has no menu.

## Who may do what

The server says who's signed in and their role (`/api/me`, read with the libraries), and the studio shows each person
only what their role lets them do, saying why the rest is off in a tooltip (pegboard's `DisabledReason`) or a note at
the top of the page: a **viewer** looks at the libraries, their widgets, theme and samples, with New library, New,
Open the studio, Save and the like off, and the editor not opened (the overview in its place); an **editor** changes
drafts too; a **publisher** also publishes, makes live, deletes a library, brings one back and changes the studio's
settings, which anyone else sees only to look at. A role is the person's in each library, as it's shared with them:
home lists only those shared with them, and a library's publishers share it from its Settings (**Sharing**: everyone in
the studio at their own role, or each person by email, `@` and a domain, a group or a script's client id at a role). A
module's part asks the same of the host, by the route a control calls (`access.canCall`, `access.whyNotCall`), so
what's off is exactly what the server would refuse. With no roles set on the server, everyone can do everything, as
before there were roles.

## The host's context

`createHost({ server, session, headers, modules, app, name, mark, paw, feedUrl, samplesHeaders, router })` makes what every
page and part reaches with `useHost()`:

- `access`: `me`, who's signed in and their role across the studio; `canCall(route, library)`, whether they can call
  a route (`PUT /api/libraries/:library/layouts`), by the least role the server's routes (`SERVER_ROUTES`) and each
  module's (`routes`) say it needs, and `whyNotCall(route, library)`, why not, in a sentence for a control that's off;
  `can(role, library)` and `whyNot(role, library)` the same by a role, for what isn't one route (opening the editor).
  A route in neither throws a `[curlytail]` sentence.
- `client`, the server's (`@curlytail/sdk/client`, at `server`, this page's own by default, sending the `session`'s
  headers, or `headers`, and signing in again on a 401);
  `libraries` and `refreshLibraries()` (one read at a time, however many ask), `libraryName(id)` (a webview's library
  named for both, `News · Story page`), and `origin()`.
- `app`, the one built in (`app`, or its studio entry as `() => import(…)`), read by `readApp()` as the `app`
  service's `load()` runs, the two at once; `appOf(library)`,
  a library's own where a module gives it one (the `app` service), else the one built in; `appWaiting` and
  `appProblemOf`. Where the `app` service can (`appAt`, `setAddress`), New library asks where the new one's app is
  installed, offering its `offeredAddress()`, and starts it from that app's template.
- `workspaceFor(library)`, made once: what a library is edited with, its kit with its own blocks (the `extensions`
  service's, where there is one), its widgets and layouts from the app's template, its samples (kept with it on the
  server, else the app's, its feeds loaded) and their helpers (`sampleKey`, `kitSamples`, `layoutSamples`,
  `setSamples`, always there), its look, and `savePreview()`. A library that's a module's (a webview's) is that
  module's `workspaceFor(id)`, carrying its `owner`, `title`, `group`, `switcher()`, `keptParts` and `page`. Nothing
  before its app is in.
- `settings`, the studio's own by part: `part(name)` and `savePart(name, value)`, a module's own under its name;
  `addressOf(name)` and `feedAddress()`.
- `branding`: `name`, `mark` and `paw`, the settings', else what it's given, else the app's, else Curlytail's; a mark
  `null` while it isn't known which, drawn as the one this browser drew last; `accent` and `welcome`, the settings'
  alone; `appBranding`, the app's own.
- `fonts` and `images`, each library's uploads: `fonts.familiesOf(library)`, `stylesheetsOf(library)` (linked while it's
  open), `madeStylesheet(library)`, `saveFonts`, `addFonts` and `removeFont`; `images.of(library)`, its pictures listed
  (`images()`, `read()`), added (`add(files)`) and removed (`remove(file)`).
- `feedFor(library, channel, feed, app)`, the app's page on a library (one of its apps', by name, else the one it's
  edited with; `{studio}` in its address this studio's), its preview's files saved as it's asked for; `phoneFor(library)`, the phone it's shown on, saving nothing.
- `service(name)` and `servicesWith(name)`; `partsAt(place)` and `partsReady(place)`; `go(to)` and `openLibrary()`, by the `router`; and
  `pluginsFor(context)`, what each module adds to the editor.

It never grows a key per module: what's a module's is a service. Each module's `provides(host)` is made first, then
each `setup(host)`, so what one asks of another doesn't depend on the order they're listed in.
