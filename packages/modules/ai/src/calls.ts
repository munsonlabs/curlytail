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
