# editor/src/plugins

A plugin is a plain object of what it adds to the studio, given as `<CurlytailStudio :plugins>`.

| File              | What it is                                                                       |
| ----------------- | -------------------------------------------------------------------------------- |
| `definePlugin.ts` | `definePlugin(plugin)`, a plugin as the studio takes it, with the parts it reads |
| `lazy.ts`         | `lazy(() => import(…))`, a component loaded the first time it's drawn            |
| `usePlugins.ts`   | Part of the state: `service(name)`, `shownParts(part)` and `fromPlugins(key)`    |
| `PluginSlot.vue`  | `<PluginSlot part>`, where a part's components are drawn, each with its props    |

**`definePlugin.ts`** marks the plugin raw, so its components are never made reactive. In development it warns of a
part the studio doesn't read, which it then leaves alone.

**`lazy.ts`** is for a plugin's or a module's part, or a module's page.

**`usePlugins.ts`.**

- `service(name)` is a plugin's `provides` by name. A later plugin's wins over an earlier one's, and it's nothing when
  none gives it.
- `shownParts(part)` is every plugin's components for one part of the studio that show now, with their props.
- `fromPlugins(key)` is what each plugin gives under `key`, in one list. Each gives a list, or a function of the studio
  that answers one.

**`PluginSlot.vue`** draws a part `folded` when it's in a menu instead.
