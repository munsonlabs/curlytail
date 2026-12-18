import { defineConfig } from 'vite-plus'

// Where the front page serves the Herald's install, as a library names it for its app.
const APP = 'http://localhost:5322/front/curlytail'

// `vp run <task>` here, or `npm run dev:harbour` from the repo's root.
export default defineConfig({
  run: {
    tasks: {
      // The studio and the front page together, the app rebuilt on every change, offered to a new library as its app.
      dev: {
        command: `CURLYTAIL_APP=${APP} vp run --filter studio-app --filter harbour-front --parallel --log labeled dev`,
        cache: false,
      },
    },
  },
})
