# inspector/src/insert

`InsertTab.vue` is pegboard's `InsertPanel` with `insertGroups.ts`'s groups:

- the built-ins by kind (Layout, Content, Actions, Embed);
- the kit's own in the `group`s they name, else This kit;
- the library's components;
- its other widgets, each a Widget block set to draw it (“Drawn inside this one: bind its data in Content.”).

Each tile's tooltip is its block's `description`, when the kit gives one. A tile clicked adds its block by what's
selected (`useAddBlock`). Dragged, it carries `{ block }`, which a layer or the canvas takes. Nothing's added in a
variant.
