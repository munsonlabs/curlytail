/** Where a toaster's parts are named, for `ui`'s classes: where they stack is its `viewport`, each toast a `root`. */
export interface BaseToasterParts {
  viewport?: string
  root?: string
  icon?: string
  wrapper?: string
  title?: string
  description?: string
  actions?: string
  close?: string
}

export interface BaseToasterProps {
  position?: 'top-start' | 'top-center' | 'top-end' | 'bottom-start' | 'bottom-center' | 'bottom-end'
  duration?: number
  max?: number
  label?: string
  ui?: BaseToasterParts
}
