# Start here

This guide takes you from nothing to a working app made with pegboard. Each step shows its code, and what that code
draws, live. Every example is a whole file: copy it into your app as it is.

## 1. Install it

Pegboard is made for Vue 3.5 or later, with Vite. Install it beside the packages it shares with your app:

```bash
npm install @curlytail/pegboard vue reka-ui @vueuse/core @munsonlabs/sigil
```

`reka-ui` gives the parts their keyboard and screen-reader behaviour, `@vueuse/core` their small helpers, and
`@munsonlabs/sigil` their icons. Your app and pegboard share one copy of each.

## 2. The stylesheet, and BaseApp

Import pegboard's stylesheet once, where your app starts. If your app has a CSS framework of its own, import it
after that framework's.

```ts main.ts
import { createApp } from 'vue'
import '@curlytail/pegboard/style.css'
import App from './App.vue'

createApp(App).mount('#app')
```

Then wrap your app in `BaseApp`, once. It draws no box of its own, so your layout doesn't change.

<!-- example: App.vue -->

Inside `BaseApp`, everything gets:

- **The page reset and the font**, for pegboard's parts and your own markup alike. Nothing outside it changes.
- **The scheme**, light or dark, for every part (step 6).
- **The toaster**: a toast from anywhere inside, with `useNotify` (the next step).
- **The words the parts say**, in English unless you give your own: `<BaseApp :labels="{ close: 'Fermer' }">`.
- **The portal**: menus, popovers and dialogs open at its end, inside the reset. Give it to your own overlays with
  `usePortalTarget`.
- **Its sides**: a panel pinned to one (`usePins`, as `DevicePanel`'s pin does) takes its width there, and the page is
  squeezed into the rest. `usePageRoom()` is the room left, which the docks and a phone's sheets fit themselves to.

## 3. A first part

Every part is a Vue component you import by name. A value is its `v-model`. This one is a form: a field with its
label, and a button that says hello with a toast.

<!-- example: FirstPart.vue -->

Every part in the sidebar works the same way. Its page shows it live, its props, its code, and its reference.

## 4. Icons

A part's `icon` is an icon's name, as a class (`i-lucide-undo-2`) or with a colon (`lucide:undo-2`): its library,
then its name there.

Pegboard bundles the Lucide icons its own parts draw, so they show at once, without a network. Icons are kept in
`@munsonlabs/sigil`'s registry, one for the page: to draw your own, register a library of them with `register`:

<!-- example: Icons.vue -->

To draw more Lucide icons beside pegboard's, add them to its library with `addLucideIcons`, once, where your app
starts. A name nobody added draws nothing and fetches nothing, unless you ask for any icon from a release on jsDelivr:

```ts main.ts
import { addLucideIcons, lucideFromCdn } from '@curlytail/pegboard'
import rocket from 'lucide-static/icons/rocket.svg?raw'

addLucideIcons({ rocket })
addLucideIcons(lucideFromCdn('0.469.0'))
```

To swap one of pegboard's icons for your own, everywhere it's drawn, `override` it:

```ts main.ts
import { override } from '@munsonlabs/sigil'

override('x', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">…</svg>', { library: 'lucide' })
```

## 5. Theming with tokens

Every colour, corner, shadow and size pegboard draws is a token: a CSS custom property named `--editor-…`. Each part
reads the same token for the same job, so you change the look by setting tokens, never by restyling parts.

Set them on `.editor-app`, the root `BaseApp` draws, to theme everything; or on any element, to theme only what's
inside it, as this example does:

<!-- example: Theming.vue -->

The tokens you'll set most:

- `--editor-primary` and `--editor-primary-soft`: the blue of what's selected, and its faint tint.
- `--editor-surface`, `--editor-field` and `--editor-border`: panels, fields, and the lines round them.
- `--editor-text` and `--editor-text-muted`: words, and quieter words.
- `--editor-radius-base`: the corner every control's corner is a step of.
- `--editor-font-sans` and `--editor-font-mono`: the type.

Every token is listed in the docs, in [The look](https://curlytail-docs.pages.dev/pegboard/the-look#tokens).

## 6. Light and dark

Pegboard draws itself light or dark by the class on `<html>`: `dark`, or none. `ThemeButton` lets someone pick, and
remembers what they picked in this browser. `usePageScheme()` reads the scheme, or sets it.

<!-- example: LightAndDark.vue -->

Give any element the class `dark` or `light`, and the parts inside it are drawn in that scheme, whatever the page's.

## 7. Phones

Under 640px wide, every menu, popover and dialog pegboard opens comes up from the bottom as a sheet, its rows big
enough for a finger. You write nothing for it. Make this window narrow, or open the page on a phone, and open the
menu:

<!-- example: Phones.vue -->

`useNarrowScreen()` tells you when the page is a phone's, a pinned panel narrowing it too, for your own layout to change.

## 8. TypeScript

Pegboard is written in TypeScript and ships its types. Each part's props, and what it takes (a menu's items, a
table's columns), have a type you import beside it:

<!-- example: Typed.vue -->

The other entries have theirs too: `import { useDocks, type DockPanel } from '@curlytail/pegboard/docks'`.

## Where to go next

- Build a whole screen, step by step: [an editor](#/editor-recipe), [a dashboard](#/dashboard-recipe), or
  [a settings page](#/settings-recipe).
- Browse the parts in the sidebar, or press ⌘K to find one. Each page has the part live, its props, its code and its
  reference.
- Read how the bigger features work: [docks](#/docks-guide), [drag and drop](#/drag-guide),
  [the layer tree](#/tree-guide), [devices](#/devices-guide) and [the tour](#/tour-guide).
