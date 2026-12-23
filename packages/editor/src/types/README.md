# editor/src/types

The shapes the editor's parts share. `index.ts` holds these:

- An editor's **props** are `<CurlytailEditor>`'s: the kit, the widgets, which is open, and the samples. Its **emit**
  tells the app of each as it changes, and its **setup** is that emit and the panels it docks.
- An **editor** is the state every part and plugin reads (`createEditor`). The package's README lists what a plugin may
  rely on. **`EditorState`** adds the shell's own (its folding, zoom and the reader's log), for the editor's parts
  alone (`useEditorState()`).
- An **edit** is the next definition, or a function given a copy of the open one to change.
- A **pointer** is what a click on the canvas does, `select` or `try`.
- A **variant choice** is what the canvas draws: the rules' (`auto`), the base, or a variant's id.
- **Docks** are pegboard's `useDocks`.
- A **frame** is one the canvas draws. It has a key, label and icon, the widget's width, scheme, data and variant
  there, whether it's focused, and how to focus it. A **frame mode** is what the frames show.

`host.ts` holds a module's types and the host's (`StudioModule`, `Host`, `HostAccess`…), and
`services.ts` every service of a studio by its name (`StudioServices`), each one's contract (`ReleasesContract`…) and how one is found (`ServiceOf`), both of which `./host` exports. `vite-env.d.ts` lets TypeScript read `.vue` imports.
