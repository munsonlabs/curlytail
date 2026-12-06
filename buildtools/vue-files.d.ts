// For the type check: a `.vue` file is a component, and what its `<script>` exports beside it is whatever it is. Only
// the plain JavaScript is checked.
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, any>
  export default component
}

declare module '*.css'

// What Vite gives `import.meta` (`env.DEV`, say), for code that reads it.
interface ImportMeta {
  readonly env?: Record<string, any>
}
