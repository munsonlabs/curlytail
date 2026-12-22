declare module 'virtual:docs-site' {
  import type { Component } from 'vue'
  import type { Site } from './site'

  export const site: Site
  /** Each page's module, by its address: its Markdown as a component. */
  export const loaders: Record<string, () => Promise<{ default: Component }>>
}

declare module 'virtual:docs-icons' {
  /** Every Lucide icon the site draws, as SVG, by its name. */
  const icons: Record<string, string>
  export default icons
}

declare module 'virtual:docs-samples' {
  /** Each file of `src/sample/` the home page shows, by its name (`kit.ts`): its code highlighted, and its shown name. */
  const samples: Record<string, { code: string; html: string; language?: string; filename?: string }>
  export default samples
}
