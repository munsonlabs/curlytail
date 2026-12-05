/** What the playground says of a component, beside what its source says: its `docs` export. */
export interface ComponentDocs {
  summary: string
  /** What each prop, v-model (`modelValue` for `v-model`), event and slot is, by its name. */
  props?: Record<string, string>
  models?: Record<string, string>
  events?: Record<string, string>
  slots?: Record<string, string>
  /** The custom properties it reads, by name, that an app or a context sets on it or around it to change its look. */
  cssVariables?: Record<string, string>
  howItWorks?: string[]
  tryIt?: string
  /** The few lines an app writes to use it, a whole `.vue` file to copy: its imports, its template, the script it needs. */
  usage?: string
}

/** The same of a script's functions: its `docs` export, by each function's name. */
export type ScriptDocs = Record<string, Pick<ComponentDocs, 'howItWorks' | 'tryIt' | 'usage'>>
