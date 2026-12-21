<div align="center">

<img src="https://raw.githubusercontent.com/munsonlabs/curlytail/main/buildtools/brand/marks/core.svg" width="176" height="176" alt="Curlytail Core">

# @curlytail/core

</div>

Widgets as data: JSON trees of blocks bound to an app's composables, drawn by `<Widget>`.

```bash
npm install https://pkg.pr.new/munsonlabs/curlytail/@curlytail/core@main vue
```

Import `@curlytail/core/style.css` once, where the app starts. Install `@munsonlabs/sigil` only to draw icons, and
`@munsonlabs/video-player` only to draw videos: an app with neither builds without them (`buildtools/checks/bareApp.ts`).

Installing it, what each entry is for, and every name each exports: in the docs,
[Core](https://curlytail-docs.pages.dev/core/getting-started/introduction). How it fits together:
[Core concepts](https://curlytail-docs.pages.dev/core/concepts/overview).

## Changing it

Its entries are in `package.json`'s `exports`, each for one thing, so an app downloads only what it uses.

- The main entry is kept small. `test/entries.spec.ts` pins its names, so adding one fails until it's meant. It also
  checks that no name is in it and another entry. What nothing outside core uses (`kitTokenDefaults`…) isn't exported
  at all.
- What a reader downloads of each entry a reader's page loads, and of the stylesheet, has a budget
  (`buildtools/checks/size.ts`), set a little over what it weighs.
- The docs' API pages are held to every entry: `npm run check:api`, in the `docs` branch's `apps/docs`, fails until a
  name added to one is listed, linked to the file that declares it, or one taken out is gone.
- `test/shared.spec.ts` reads the entries from `package.json`. One added and not in `SHARED_MODULES` fails until it's
  shared. `OPTIONAL_MODULES`, the icon and video entries, are shared only once the page has loaded them or a host says
  how, so an app's bundler never looks for a peer the app hasn't got.
- `./definitions` and `./extensions` import nothing of Vue, so a server or a script reads them in Node.
