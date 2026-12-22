# browser

A public page in Playwright's Chromium, where it's installed; without it each function here answers nothing.

- `headless.ts` opens the browser and the page, drops any request that isn't to a public address
  (`../public/address.ts`), and takes what's wanted: pictures and an outline (`lookAtSite`), or the page's markup and
  stylesheets (`loadInBrowser`).
- `in-page.ts` holds what runs inside the page: clearing what sits over it, and outlining what's drawn. `headless.ts`
  hands each function to `page.evaluate`, which sends its source to the browser, so these import nothing and keep all
  they use inside themselves.
