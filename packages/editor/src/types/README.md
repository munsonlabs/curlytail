# editor/src/types

The shapes the editor's parts share. A studio's **props** are `<CurlytailStudio>`'s: the kit, the widgets, which is
open and the samples; its **emit** tells the app of each as it changes, and its **setup** is that emit and the panels
it docks. A **studio** is the state every part and plugin reads (`createStudio`; the package's README lists what a
plugin may rely on). An **edit** is the next definition, or a function given a copy of the open one to change. A
**pointer** is what a click on the canvas does, `select` or `try`; a **variant choice** is what the canvas draws, the
rules' (`auto`), the base, or a variant's id. **Docks** are pegboard's `useDocks`. A **frame** is one the canvas draws: its key, label and icon, the widget's width, scheme, data and variant there, whether it's focused and how to focus it; a **frame mode** what the frames show. These are `index.ts`'s. `host.ts` holds
a module's and the host's (`StudioModule`, `Host`, `HostAccess`, `Services`…), which `./host` exports. `vite-env.d.ts` lets TypeScript
read `.vue` imports.
