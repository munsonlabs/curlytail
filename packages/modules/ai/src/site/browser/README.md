# browser

A public page in Playwright's Chromium, where it's installed; without it each function here answers nothing.

- `headless.ts` opens the browser and the page, and takes what's wanted: pictures and an outline (`lookAtSite`), or
  the page's markup and stylesheets (`loadInBrowser`). Service workers are blocked, and WebRTC kept to the proxy.
- `pictureOfMarkup` draws a page of its own markup instead, a widget's, and pictures its body's first element as a
  PNG. What the markup loads goes through the same proxy.
- `publicProxy.ts` is the proxy the browser is launched with, on this machine. It looks up the host of each request
  and tunnel (`../public/address.ts`), refuses one that isn't public with a 403, and sends the rest to the address it
  checked. A redirect comes back to the browser as it is, so the address it points to is checked as a request of its
  own.
- Playwright's own request routing isn't the guard: it never sees a redirect the browser follows, a service worker's
  fetch, or a WebSocket.
- `in-page.ts` holds what runs inside the page: clearing what sits over it, and outlining what's drawn. `headless.ts`
  hands each function to `page.evaluate`, which sends its source to the browser, so these import nothing and keep all
  they use inside themselves.
