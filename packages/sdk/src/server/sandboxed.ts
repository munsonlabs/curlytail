// A file opened on its own, an SVG say, runs no script, and isn't read as any type but its own.
export const SANDBOXED_HEADERS: Readonly<Record<string, string>> = {
  'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
  'X-Content-Type-Options': 'nosniff',
}
