# markup

What a page's HTML says, read from its text: plain functions, fetching nothing.

- `outline.ts` outlines its markup for a model that can't see it drawn: tags, classes and text cut short
  (`outlinePage`).
- `stylesheets.ts` finds the stylesheets it links (`stylesheetHrefs`), which `../site.ts` then fetches.
