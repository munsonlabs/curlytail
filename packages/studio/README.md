<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/docs/public/brand/marks/studio.svg" width="176" height="176" alt="Curlytail Studio">

# @curlytail/studio

</div>

The whole studio as an app: its libraries, its settings, and the modules it's given.

## Entries

| Entry | What it is                                                                         |
| ----- | ---------------------------------------------------------------------------------- |
| `.`   | `createStudioApp`, `createHost`, `readStudioConfig` and `signIn`, with their types |

- `createStudioApp(options)` is the studio as an app: its router, frame and editor page.
- `createHost(options)` is the studio's context for every page and module part (`useHost()`, `@curlytail/editor/host`).
- `readStudioConfig()` reads its `/studio.json`: its API's address and the provider it signs in with.
- `signIn(options)` signs a person in with an OIDC provider, before anything else.
- The types are `StudioAppOptions`, `HostOptions`, `SignInOptions`, `Session` and `StudioConfig`.

## The app

```ts
import '@curlytail/pegboard/style.css'
import { createStudioApp } from '@curlytail/studio'
import notes from './notes/studio'

createStudioApp({ modules: [notes], app: () => import('./app/studio'), server: 'https://studio.example.com' }).mount('#studio')
```

`createStudioApp({ modules, app, server, session, headers, base, history, name, mark, paw, feedUrl, samplesHeaders })`
makes the host (below) and a router:

| Address                    | Page                                                            |
| -------------------------- | --------------------------------------------------------------- |
| `/`                        | Home                                                            |
| `/libraries/<library>`     | A library's overview                                            |
| `/edit/<library>/<widget>` | The editor (`/edit/<library>` opens the library's first widget) |
| A module page's path       | That module's page                                              |
| Any other                  | Home                                                            |

The router names no module's page. Each change of page is a view transition (pegboard's `transitionPages`): the
header's pills, its tabs' highlight and each library's card glide into place while the rest crossfades. Every page is
drawn in pegboard's `BaseApp`.

**While it loads.** The studio reads the libraries, and for a library's page its app and its own blocks. Until then it
shows a loader, held back a moment so a quick load never shows it. A library's overview shows its own shape under the
header instead. A page that `fills` the window shows an editor's shape, with its bars at once when it was come to from
another page.

**A library with no app.** Each module's `app-missing` part is drawn, given `library` and `problem`. When no module has
one, a sentence says so.

**The header.** A page that `fills` the window (an editor) has the window to itself. Any other page sits under the
header, which holds:

- the studio's mark (home) and its name, or the open library's switcher (its menu, each module page's `menu`, then
  every library);
- the library's tabs (pegboard's `PageTabs`), each module page's `tab` at its `order`;
- the phone, light or dark, and the open page's own actions (`AppPage`'s `actions`).

Short of room, they fold a step at a time on one row.

**The phone.** It shows the open library's page as a reader gets it (`phoneFor(library)`), or the studio's feed when no
library is open. It can be a phone or a tablet, upright or on its side, iOS or Android, turned in 3D or flat, and this
browser remembers each choice. It shows Live, or Preview where the library has a release there, and one of the
library's feeds or all of them. Where the library is installed in several apps, it shows one app's own page: the one
it's edited with at first, then the one picked, remembered in this browser. It can be reloaded or opened in a tab.

**Home.** Each module's `home-ask` part sits under the greeting. Below it, every library from the server's one summary
is a card, drawn by the first widget a sample takes. Each module's `library-card` part is on the card, given `library`
and `summary` (what the module said of it). The cards are ordered by when each library was made, or by name, and a
last card makes another. **New library** names one and makes its id from the name, refusing in a sentence when the id
is taken. It starts the library with the app's template or from scratch.

**A library's overview.** Each draft is a card on a sample it takes, and a click opens the editor on it.

- Each module's `draft-card` part sits at a card's foot, given `library`, `definition` and `drafts` to change
  (`v-model`). A draft with no sample to draw gets the module's `draft-card-empty` part, given the same.
- **New**, beside Open the studio, is the editor's `NewWidgetModal`. The new widget is saved with the drafts before the
  editor opens on it.
- Above the cards are each module's `library-ask` part (given `library`, with `drafts` and `vars` to change), then its
  `library-pills` and `library-overview` parts (given `library`, `drafts`, `vars` and `icons`).
- **Apply template** adds what the library hasn't got of its app's template, each copy knowing the template widget it
  came from.
- A copy whose template widget the app's build has since changed is marked **Template updated** on its card, and
  counted beside the widgets. One left as it was has **Update**, which makes it the template's (with Undo). A copy whose
  template widget is gone says so on its card, and nothing more.
- One edited since has **Review**: what the template and the library each changed, side by side, the clashes to pick.
  **Take the template's**, **Keep mine** or **Merge** saves it as a draft on the template's now, with Undo.
- A pill counts what the template has changed across the widgets, the layouts and the look. It opens a menu of each,
  the one place to update or review them all.
- Coming back, the overview is drawn as it was left and scrolled where it was, then brought up to date.

**Theme and Samples.** A library's Theme page edits its look for every widget: its tokens, beside its widgets drawn
with them, and its fonts. The fonts are its app's own stylesheet and font files uploaded. Each family is offered first
in font fields, and goes on the text or the headings in a click. A library started from its app's template takes the
template's look, and when a later build changes it the Theme page says so. A token the library never set follows the
template's in a click (**Update**). One it set is shown beside the template's, kept or taken one by one (**Review**).
The Samples page reads the library's feeds again each
time the library opens, and says why one fails. It keeps pasted samples beside the feeds, or alone, and **Use the
kit's** forgets them.

**Settings.** `/settings` holds the studio's branding: its name, the home page's welcome, its accent (which recolours
the chrome), and its logo and paw. Below are each module's `settings` part (given `name`, to save its part under), the
addresses the studio opens what's published at, and the libraries deleted in the last 30 days, with Restore. The API
page (`/settings/api`) lists every route the server answers, its own and each module's, with the least role it needs
and a request to copy. A library has a Settings tab for its publishers where there are roles, with its Sharing, and
wherever a module puts a `library-settings` part on it. A library deleted from its card on home comes back with Undo on
the toast.

**The editor.** The editor page opens `<CurlytailStudio>` on the library's drafts, look and icon set (`useDrafts`,
`useLibraryTheme`, `useLibraryIcons`), keeping the widgets a webview's page draws (`kept`). It's given the kit in the
library's look, its samples, each module's `plugin`, and the library's fonts and images as the `fonts` and `images`
services. A failed save, or someone else's saved first, is `SaveProblem`, with Try again.

## Its config

`readStudioConfig()` reads `/studio.json` from the page's own origin, `no-cache`, before the app is made. It holds
`{ api, oidc }`: the API's address and the provider the studio signs in with (`signIn`'s options), so one build serves
any studio. It holds no secret, and nothing in the page's own address changes it.

- With no file, the API is the page's own origin and nobody signs in.
- An `api` or `oidc.issuer` that isn't `https://` (but `localhost` and `127.0.0.1`), or a file that isn't the shape,
  comes back as a `[curlytail]` sentence in `{ problem }`, never thrown.

## Signing in

The studio signs a person in with any provider that speaks OIDC (Logto, WorkOS, Auth0, Keycloak…), the provider a
matter of settings alone, before it reads anything:

```ts
const session = await signIn({ issuer: 'https://auth.example.com', clientId: 'studio', audience: 'https://api.example.com' })
createStudioApp({ modules, server: 'https://api.example.com', session }).mount('#studio')
```

`signIn` (`oidc-client-ts`) runs the code flow with PKCE. With nobody signed in in this tab, the page goes to the
provider, and comes back to the page it was on once they are. `signIn` answers only then.

- The token is asked for `audience`, the API, sent as RFC 8707's `resource` (or `audienceParameter`, for a provider that
  names it otherwise). Its `scope` is `openid email profile offline_access` unless told otherwise.
- It's renewed with its refresh token `renewBefore` (60) seconds before it runs out.
- Given the `session`, the host's client sends `Authorization: Bearer` with every request. A 401 sends the page to sign
  in again, once however many requests were refused.
- The header has the person's menu: who's signed in, and **Sign out**, which signs out at the provider too where it has
  an end-session endpoint.

With no session, as on this machine (`localOnly`), the studio signs nobody in and the header has no menu.

## Who may do what

The server says who's signed in and their role (`/api/me`, read with the libraries). The studio shows each person only
what their role lets them do. It says why the rest is off, in a tooltip (pegboard's `DisabledReason`) or a note at the
top of the page.

| Role      | What they may do                                                                           |
| --------- | ------------------------------------------------------------------------------------------ |
| Viewer    | Look at the libraries, their widgets, theme and samples                                    |
| Editor    | Change drafts too                                                                          |
| Publisher | Also publish, make live, delete a library, bring one back and change the studio's settings |

A viewer finds New library, New, Open the studio, Save and the like off, and the overview opens in place of the editor.
Anyone but a publisher sees the studio's settings only to look at.

A role is the person's in each library, as it's shared with them, so home lists only the libraries shared with them. A
library's publishers share it from its Settings (**Sharing**): with everyone in the studio at their own role, or at a
role with each person by email, a domain (`@` and the domain), a group or a script's client id.

A module's part asks the host the same, by the route a control calls (`access.canCall`, `access.whyNotCall`), so what's
off is exactly what the server would refuse. With no roles set on the server, everyone can do everything, as before
there were roles.

## The host's context

`createHost({ server, session, headers, modules, app, name, mark, paw, feedUrl, samplesHeaders, router })` makes what
every page and part reaches with `useHost()`:

| Key                                   | What it is                                                          |
| ------------------------------------- | ------------------------------------------------------------------- |
| `access`                              | Who's signed in, and whether they may call a route or act at a role |
| `client`                              | The server's client (`@curlytail/sdk/client`)                       |
| `libraries`, `refreshLibraries()`     | The libraries listed, and reading them again                        |
| `libraryName(id)`, `origin()`         | A library's name, and the server's origin                           |
| `app`, `appOf(library)`               | The app built in, and a library's own app                           |
| `appWaiting`, `appProblemOf`          | Whether a library's app is still being read, and why there's none   |
| `workspaceFor(library)`               | What a library is edited with                                       |
| `settings`                            | The studio's own settings, by part                                  |
| `branding`                            | The studio's name, mark, paw, accent and welcome                    |
| `fonts`, `images`                     | Each library's uploaded fonts and images                            |
| `feedFor(…)`, `phoneFor(library)`     | The app's page on a library, and the phone it's shown on            |
| `service(name)`, `servicesWith(name)` | A module's service by name, and every service with a key            |
| `partsAt(place)`, `partsReady(place)` | The modules' parts at a place, and whether they're in               |
| `go(to)`, `openLibrary()`             | Going to a page, and the open library, by the `router`              |
| `pluginsFor(context)`                 | What each module adds to the editor                                 |

**`access`.** `me` is who's signed in and their role across the studio. `canCall(route, library)` says whether they can
call a route (`PUT /api/libraries/:library/layouts`), by the least role it needs. The server's routes
(`SERVER_ROUTES`) and each module's (`routes`) say which. `whyNotCall(route, library)` says why not, in a sentence for a
control that's off. `can(role, library)` and `whyNot(role, library)` do the same by a role, for what isn't one route
(opening the editor). A route in neither list throws a `[curlytail]` sentence.

**`client` and the libraries.** The client is at `server` (this page's own by default). It sends the `session`'s
headers, or `headers`, and signs in again on a 401. `refreshLibraries()` reads the list one read at a time, however
many ask. `libraryName(id)` names a webview's library for both, as `News · Story page`.

**The app.** `app` is the one built in (`app`, or its studio entry as `() => import(…)`). `readApp()` reads it while
the `app` service's `load()` runs, the two at once. `appOf(library)` is a library's own app where a module gives it one
(the `app` service), else the one built in. Where the `app` service can (`appAt`, `setAddress`), New library asks where
the new library's app is installed, offering its `offeredAddress()`, and starts it from that app's template.

**`workspaceFor(library)`**, made once, is what a library is edited with:

- its kit with its own blocks (the `extensions` service's, where there is one);
- its widgets, layouts and look (`theme`) from the app's template;
- its samples (kept with it on the server, else the app's, its feeds loaded) and their helpers (`sampleKey`,
  `kitSamples`, `layoutSamples`, `setSamples`, always there);
- its look, and `savePreview()`.

A library that's a module's (a webview's) is that module's `workspaceFor(id)`, carrying its `owner`, `title`, `group`,
`switcher()`, `keptParts` and `page`. There's no workspace before its app is in.

**`settings` and `branding`.** `settings.part(name)` and `savePart(name, value)` keep a module's own part under its
name, and `addressOf(name)` and `feedAddress()` give the addresses. `branding`'s `name`, `mark` and `paw` are the
settings', else what the studio is given, else the app's, else Curlytail's. A mark is `null` while it isn't known
which, drawn as the one this browser drew last. `accent` and `welcome` are the settings' alone, and `appBranding` is the
app's own.

**`fonts` and `images`.** `fonts.familiesOf(library)` and `stylesheetsOf(library)` (linked while it's open),
`madeStylesheet(library)`, `saveFonts`, `addFonts` and `removeFont` handle a library's fonts. `images.of(library)` lists
its pictures (`images()`, `read()`), adds them (`add(files)`) and removes them (`remove(file)`).

**The app's page.** `feedFor(library, channel, feed, app)` is the app's page on a library. It's one of the library's
apps by name, else the one it's edited with, and `{studio}` in its address is this studio's. Its preview's files are
saved as it's asked for. `phoneFor(library)` is the phone it's shown on, saving nothing.

The host never grows a key per module: what's a module's is a service. Each module's `provides(host)` is made first,
then each `setup(host)`, so what one asks of another doesn't depend on the order they're listed in.
