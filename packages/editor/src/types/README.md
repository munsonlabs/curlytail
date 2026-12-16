# editor/src/types

The shapes the editor's parts share. A studio's **props** are `<CurlytailStudio>`'s: the kit, the widgets, which is
open and the samples; its **emit** tells the app of each as it changes, and its **setup** is that emit and the panels
it docks. A **studio** is the state every part and plugin reads (`createStudio`; the package's README lists what a
plugin may rely on). An **edit** is the next definition, or a function given a copy of the open one to change. A
**pointer** is what a click on the canvas does, `select` or `try`; a **variant choice** is what the canvas draws, the
rules' (`auto`), the base, or a variant's id. **Docks** are pegboard's `useDocks`. `vite-env.d.ts` lets TypeScript
read `.vue` imports.
