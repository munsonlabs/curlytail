import type { RouteGroup } from '@curlytail/sdk/api'
import { CALLS, type CallName, HOSTED_CALLS } from './calls'

// What each of the AI's calls does, as the API answers it itself.
const CALL_DOES: Record<CallName, string> = {
  changeWidget: 'Edits to one widget, from a prompt: a tweak, or a larger change.',
  generateWidgets: 'New widgets for the kit, from a prompt, and from a website when one is named.',
  extractTheme: 'A website’s look as the kit’s tokens, with its font files.',
  generateSample: 'A sample a widget’s match takes, to draw it with.',
  generateLayout: 'A layout of the library’s widgets, from a website’s page when one is named.',
  generateBlock: 'A block of the library’s own, written as a web component.',
}

// The AI as the API answers it, and building a library through a studio, as data, for the studio's API page, as
// `SERVER_ROUTES` is the server's own.
export const AI_ROUTES: RouteGroup[] = [
  {
    id: 'hosted',
    title: 'The AI, answered by the API',
    about:
      'Where the API holds a key for the Claude API, it answers the AI’s calls itself, as the studio’s pages ask them. A request that accepts application/x-ndjson hears each step as a { progress } line, then { answer } or { error }. Each person has a limit a day, in tokens, where AI_DAILY_LIMIT sets one: past it, a call is a 429 saying when it resets, and while it’s set wrong, a 503. Without a key, each call is a 404.',
    routes: [
      {
        method: 'GET',
        path: '/api/ai/hosted',
        role: 'viewer',
        does: 'Whether the API answers the AI itself, and the tokens you’ve used today against the limit, with when it resets.',
      },
      {
        method: 'GET',
        path: '/api/ai/usage',
        role: 'viewer',
        does: 'A day’s use of the AI by person and job, in answers and tokens: everyone’s to an admin, else your own. ?day=2026-01-31',
      },
      ...(Object.keys(CALLS) as CallName[]).map((name) => ({
        method: 'POST',
        path: HOSTED_CALLS[name],
        role: 'editor' as const,
        does: CALL_DOES[name],
      })),
    ],
  },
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
