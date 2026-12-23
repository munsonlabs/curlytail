// The AI's calls, by the name the studio asks each by, with the path the AI answers it at.
export const CALLS = {
  changeWidget: '/api/change',
  generateWidgets: '/api/widgets',
  extractTheme: '/api/theme',
  generateSample: '/api/sample',
  generateLayout: '/api/layout',
  generateBlock: '/api/blocks',
} as const

export type CallName = keyof typeof CALLS

// The same calls answered by a studio's API itself, under its own `/api/ai/`, where it holds a key for the Claude API.
export const HOSTED_CALLS = Object.fromEntries(Object.entries(CALLS).map(([name, path]) => [name, path.replace(/^\/api\//, '/api/ai/')])) as {
  [Name in CallName]: string
}
