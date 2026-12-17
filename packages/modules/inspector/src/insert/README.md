# inspector/src/insert

`InsertTab.vue` is pegboard's `InsertPanel` with `insertGroups.ts`'s groups: the built-ins by kind (Layout, Content,
Actions, Embed), the kit's own in the `group`s they name, else This kit, the library's components, and its other widgets
(“Drawn inside this one: bind its data in Content.”), each a Widget block set to draw it; each tile's tooltip its block's
`description`, when the kit gives one. A tile clicked adds its block by what's selected
(`useAddBlock`); dragged, it carries `{ block }`, which a layer or the canvas takes. Nothing's added in a variant.
