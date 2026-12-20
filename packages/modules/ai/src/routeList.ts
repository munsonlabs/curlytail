import type { RouteGroup } from '@curlytail/sdk/api'
import { CALLS } from './calls'

// Building a library through a studio, as data, for the studio's API page, as `SERVER_ROUTES` is the server's own.
export const AI_ROUTES: RouteGroup[] = [
  {
    id: 'build',
    title: 'Building a library',
    about:
      'A whole library built in the background, with the library’s app where it’s installed: widgets from the prompt, checked against the kit and saved to the drafts; when the prompt names a website, a layout of its front page too; then published, and made live, when asked. It answers at once with a job to follow. On a studio that can’t run a model, “ai” names the Curlytail AI that builds it, on a machine with Claude Code, where the studio can reach it.',
    routes: [
      {
        method: 'POST',
        path: '/api/ai/build',
        role: 'editor',
        does: 'Builds a library from a prompt and the app’s data (a feed, several as feeds, or samples). layout: false skips the layout; publish and live release it.',
        body: {
          ai: { url: 'https://<tunnel>.trycloudflare.com', token: '<token>' },
          prompt: 'Go to example.com and build widgets based on their site',
          library: { id: 'news', name: 'News' },
          app: 'https://app.example.com/curlytail',
          feed: 'https://example.com/feed.json',
        },
      },
      {
        method: 'POST',
        path: '/api/ai/build/status',
        role: 'editor',
        does: 'How a build is going: its steps, then what it made, or why it failed.',
        body: { ai: { url: 'https://<tunnel>.trycloudflare.com', token: '<token>' }, job: '<job>' },
      },
    ],
  },
]

// The Curlytail AI's own routes, on its own address, which the page doesn't list: what the studio's pages ask it, and its ping.
export const NOT_LISTED = ['/api/ping', ...Object.values(CALLS)]
