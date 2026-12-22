// Drawn in the seal's own 8×8 box, its middle at 4,4: `line` stroked, `fill` filled.
export interface Glyph {
  name: string
  line?: string
  fill?: string
}

/** Each package's glyph, by its name without `@curlytail/`: the file its mark is written to. */
export const GLYPHS: Record<string, Glyph> = {
  core: { name: 'Core', fill: 'M4 2.5A1.5 1.5 0 1 1 4 5.5A1.5 1.5 0 1 1 4 2.5Z' },
  sdk: { name: 'SDK', line: 'M2.7 2.3L1.8 4L2.7 5.7M5.3 2.3L6.2 4L5.3 5.7' },
  editor: { name: 'Editor', line: 'M2.1 5.9L2.4 4.5L4.9 2L6 3.1L3.5 5.6Z' },
  server: { name: 'Server', line: 'M2 3H6M2 5H6' },
  studio: { name: 'Studio', fill: 'M2 2H3.6V3.6H2ZM4.4 2H6V3.6H4.4ZM2 4.4H3.6V6H2ZM4.4 4.4H6V6H4.4Z' },
  pegboard: {
    name: 'Pegboard',
    fill: 'M2 1.4A.6.6 0 1 1 2 2.6A.6.6 0 1 1 2 1.4ZM4 1.4A.6.6 0 1 1 4 2.6A.6.6 0 1 1 4 1.4ZM6 1.4A.6.6 0 1 1 6 2.6A.6.6 0 1 1 6 1.4ZM2 3.4A.6.6 0 1 1 2 4.6A.6.6 0 1 1 2 3.4ZM4 3.4A.6.6 0 1 1 4 4.6A.6.6 0 1 1 4 3.4ZM6 3.4A.6.6 0 1 1 6 4.6A.6.6 0 1 1 6 3.4ZM2 5.4A.6.6 0 1 1 2 6.6A.6.6 0 1 1 2 5.4ZM4 5.4A.6.6 0 1 1 4 6.6A.6.6 0 1 1 4 5.4ZM6 5.4A.6.6 0 1 1 6 6.6A.6.6 0 1 1 6 5.4Z',
  },
  ai: { name: 'AI', fill: 'M4 1.6L4.6 3.4L6.4 4L4.6 4.6L4 6.4L3.4 4.6L1.6 4L3.4 3.4Z' },
  builds: { name: 'Builds', line: 'M4 6V2.2M2.4 3.8L4 2.2L5.6 3.8' },
  extensions: { name: 'Extensions', line: 'M4 2V6M2 4H6' },
  inspector: { name: 'Inspector', line: 'M2.3 2.3L3 5.7L3.9 4.3L5.5 5.9M3.9 4.3L5.5 3.9' },
  layouts: { name: 'Layouts', fill: 'M1.9 1.9H3.6V6.1H1.9ZM4.4 1.9H6.1V3.6H4.4ZM4.4 4.4H6.1V6.1H4.4Z' },
  releases: { name: 'Releases', line: 'M2.1 4.1L3.4 5.4L5.9 2.6' },
  webviews: { name: 'Webviews', line: 'M1.9 2.2H6.1V5.8H1.9ZM1.9 3.4H6.1' },
  'ai-cli': { name: 'AI command', line: 'M2 2.6L3.4 4L2 5.4M4.2 5.6H6.1' },
  'docs-app': { name: 'Docs app', line: 'M2.3 1.9H5.7V6.1H2.3ZM3.2 3.3H4.8M3.2 4.7H4.8' },
  'api-app': { name: 'API app', line: 'M3 2.3L1.7 4L3 5.7M5 2.3L6.3 4L5 5.7' },
  'studio-app': { name: 'Studio app', line: 'M2.3 5.8V3.1L4 2.1L5.7 3.1V5.8' },
}
